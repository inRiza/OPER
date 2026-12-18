import { PROVIDERS, SERVICES } from "../seed";
import { hashPassword } from "./password";
import { saveService, type ServiceInput } from "./catalog";
import type { Db } from "./db";

/** Akun demo (kata sandi sama, lihat /masuk). Bu Yati sengaja belum punya profil penyedia untuk demo pendaftaran. */
export const DEMO_PASSWORD = "oper2026";
const DEMO_USERS = [
  { id: "u-sari", name: "Sari", email: "sari@demo.oper.id", role: "requester", area: "sekeloa", provider: null, interests: ["laundry", "angkut", "bersih"], pickup: true, loc: { lat: -6.88655, lng: 107.6182 } },
  { id: "u-raka", name: "Raka", email: "raka@demo.oper.id", role: "requester", area: "dago", provider: null, interests: ["tebengan", "servis", "print"], pickup: null, loc: { lat: -6.88452, lng: 107.61338 } },
  { id: "u-asep", name: "Pak Asep", email: "asep@demo.oper.id", role: "provider", area: "sekeloa", provider: "p-asep", interests: [], pickup: null, loc: null },
  { id: "u-yati", name: "Bu Yati", email: "yati@demo.oper.id", role: "provider", area: "sekeloa", provider: null, interests: [], pickup: null, loc: null },
] as const;

/** Isi DB kosong dengan 15 penyedia contoh, 24 layanan, dan akun demo. Idempoten. */
export async function seedDatabase(d: Db) {
  const [{ n }] = await d.q<{ n: number }>(`SELECT count(*)::int AS n FROM users`);
  // DB lama: lengkapi profil kebutuhan akun demo yang belum punya
  for (const u of DEMO_USERS)
    if (u.interests.length) await d.q(`UPDATE users SET interests = $2::jsonb, pickup_pref = $3 WHERE id = $1 AND interests = '[]'::jsonb`, [u.id, JSON.stringify(u.interests), u.pickup]);
  // Titik domisili akun demo peminta (Beranda menampilkan alamatnya); hanya bila belum ditandai.
  for (const u of DEMO_USERS) if (u.loc) await d.q(`UPDATE users SET lat = $2, lng = $3 WHERE id = $1 AND lat IS NULL`, [u.id, u.loc.lat, u.loc.lng]);
  if (n > 0) return;
  for (const u of DEMO_USERS)
    await d.q(`INSERT INTO users (id, name, email, password_hash, role, area, is_demo, interests, pickup_pref) VALUES ($1,$2,$3,$4,$5,$6,true,$7::jsonb,$8) ON CONFLICT DO NOTHING`, [u.id, u.name, u.email, hashPassword(DEMO_PASSWORD), u.role, u.area, JSON.stringify(u.interests), u.pickup]);
  const owner = new Map<string, string>(DEMO_USERS.filter((u) => u.provider).map((u) => [u.provider!, u.id]));
  for (const p of PROVIDERS) {
    const areas = [...new Set(SERVICES.filter((s) => s.providerId === p.id).flatMap((s) => s.areas))];
    await d.q(
      `INSERT INTO providers (id, user_id, name, base_area, areas, reply_min, verified_by_team, completed, recommend_yes, recommend_total, is_seed, consent_at)
       VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,$9,$10,true, now()) ON CONFLICT DO NOTHING`,
      [p.id, owner.get(p.id) ?? null, p.name, areas[0] ?? null, JSON.stringify(areas), p.replyMin, p.verified, p.completed, p.recommendYes, p.recommendTotal],
    );
  }
  for (const s of SERVICES) {
    const input: ServiceInput = {
      category: s.category,
      title: s.title,
      description: s.description,
      areas: s.areas,
      schedule: s.schedule,
      pickup: s.pickup === true ? "yes" : s.pickup === false ? "no" : "depends",
      pickupAreas: s.pickup ? s.areas : [],
      packages: s.packages.map((p) => ({ name: p.name, priceMin: p.priceMin, priceMax: p.priceMax ?? null, unit: p.unit, includes: p.includes ?? [], leadTime: p.leadTime ?? null })),
      minOrder: s.minOrder ?? null,
      extraFees: s.extraFees ?? null,
      notServed: s.notServed ?? [],
      paymentMethods: s.paymentMethods ?? [],
      aliases: s.aliases ?? [],
      faq: s.faq,
      terms: s.terms,
      fieldSources: {},
    };
    await saveService(d, s.providerId, input, s.id, true, new Date(Date.now() - s.createdDaysAgo * 86_400_000));
    if (s.routeFrom && s.routeTo) await d.q(`UPDATE services SET route_from = $2, route_to = $3 WHERE id = $1`, [s.id, s.routeFrom, s.routeTo]);
  }
}
