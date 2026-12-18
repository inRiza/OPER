import { randomBytes } from "node:crypto";
import { AREA_CENTER, BANNED, CATEGORIES, areaOf, catLabel, distanceKm, inBounds, isLatLng, kmText, rupiah, type AreaCode, type CategoryCode, type LatLng } from "../domain";
import { hasContact } from "../kb";
import type { LiveConv } from "../live";
import { InputError } from "./catalog";
import type { Db, Query } from "./db";
import type { SessionUser } from "./auth";

const rid = (p: string) => `${p}${randomBytes(6).toString("hex")}`;
const DAY = 86400000;

/** Identitas peminta di percakapan live, sama dengan klien (store.tsx). */
export const liveRequesterId = (u: SessionUser) => (u.demo ? "demo:sari" : `u:${u.email.toLowerCase()}`);
const liveRequesterName = (u: SessionUser) => (u.demo ? "Sari" : u.name);

export type NeedInput = { category: CategoryCode | null; title: string; body: string; neededText: string | null; budget: number | null; postAt: number; weekly: boolean; loc: LatLng };

const isCategory = (v: unknown): v is CategoryCode => CATEGORIES.some((c) => c.code === v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** Validasi broadcast dari klien. Waktu tayang boleh sekarang sampai 60 hari ke depan. */
export function parseNeed(b: Record<string, unknown>, u: SessionUser, now = Date.now()): NeedInput {
  const title = str(b.title, 60);
  if (title.length < 3) throw new InputError("title", "Judul minimal 3 huruf.");
  const body = str(b.body, 400) || title;
  const category = isCategory(b.category) ? b.category : null;
  const text = `${title} ${body}`;
  if (BANNED.test(text)) throw new InputError("title", "Jasa ini tidak diizinkan di Oper.");
  if (hasContact(text)) throw new InputError("title", "Jangan cantumkan nomor HP, email, atau akun medsos.");
  const budget = typeof b.budget === "number" && Number.isFinite(b.budget) ? Math.round(b.budget) : null;
  if (budget != null && (budget < 5000 || budget > 50_000_000)) throw new InputError("budget", "Budget Rp5.000–Rp50.000.000.");
  const postAt = typeof b.postAt === "number" && Number.isFinite(b.postAt) ? Math.max(now, b.postAt) : now;
  if (postAt > now + 60 * DAY) throw new InputError("postAt", "Jadwal maksimal 60 hari ke depan.");
  const loc = isLatLng(b.loc) && inBounds(b.loc) ? b.loc : (u.loc ?? AREA_CENTER[u.area as AreaCode] ?? AREA_CENTER.ganesha);
  return { category, title, body, neededText: str(b.neededText, 80) || null, budget, postAt, weekly: b.weekly === true, loc };
}

export async function createNeed(q: Query, u: SessionUser, n: NeedInput) {
  const id = rid("nd_");
  await q(
    `INSERT INTO needs (id, series_id, requester_id, requester_live, requester_name, category, title, body, area, lat, lng, needed_text, budget, weekly, post_at)
     VALUES ($1,$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, to_timestamp($14 / 1000.0))`,
    [id, u.id, liveRequesterId(u), liveRequesterName(u), n.category, n.title, n.body, areaOf(n.loc).area, n.loc.lat, n.loc.lng, n.neededText, n.budget, n.weekly, n.postAt],
  );
  return id;
}

/** Mingguan: setiap kemunculan yang sudah tayang menyambung ke minggu berikutnya (dibuat saat dibaca, tanpa cron). */
export async function rollWeekly(q: Query, now = Date.now()) {
  const due = await q<{ id: string; post_ms: number }>(
    `SELECT id, extract(epoch FROM post_at) * 1000 AS post_ms FROM needs WHERE weekly AND next_id IS NULL AND status = 'open' AND post_at <= now() LIMIT 50`,
  );
  for (const r of due) {
    let next = Number(r.post_ms) + 7 * DAY;
    while (next <= now) next += 7 * DAY;
    const id = rid("nd_");
    await q(
      `INSERT INTO needs (id, series_id, requester_id, requester_live, requester_name, category, title, body, area, lat, lng, needed_text, budget, weekly, post_at)
       SELECT $2, series_id, requester_id, requester_live, requester_name, category, title, body, area, lat, lng, needed_text, budget, true, to_timestamp($3 / 1000.0)
       FROM needs WHERE id = $1 AND next_id IS NULL`,
      [r.id, id, next],
    );
    await q(`UPDATE needs SET next_id = $2 WHERE id = $1`, [r.id, id]);
  }
}

/**
 * "Posting sekarang": kemunculan terjadwal berikutnya langsung tayang. Untuk seri mingguan, kemunculan
 * minggu depan tetap di jam aslinya (bukan 7 hari dari sekarang), sama seperti jadwal di klien.
 */
export async function postNow(d: Db, seriesId: string, userId: string) {
  return d.tx(async (q) => {
    const [r] = await q<{ id: string; weekly: boolean; post_ms: number }>(
      `SELECT id, weekly, extract(epoch FROM post_at) * 1000 AS post_ms FROM needs WHERE series_id = $1 AND requester_id = $2 AND status = 'open' AND post_at > now() ORDER BY post_at LIMIT 1 FOR UPDATE`,
      [seriesId, userId],
    );
    if (!r) return null;
    if (r.weekly) {
      const next = rid("nd_");
      await q(
        `INSERT INTO needs (id, series_id, requester_id, requester_live, requester_name, category, title, body, area, lat, lng, needed_text, budget, weekly, post_at)
         SELECT $2, series_id, requester_id, requester_live, requester_name, category, title, body, area, lat, lng, needed_text, budget, true, to_timestamp($3 / 1000.0) FROM needs WHERE id = $1`,
        [r.id, next, Number(r.post_ms) + 7 * DAY],
      );
      await q(`UPDATE needs SET post_at = now(), next_id = $2 WHERE id = $1`, [r.id, next]);
    } else await q(`UPDATE needs SET post_at = now() WHERE id = $1`, [r.id]);
    return r.id;
  });
}

/* ---------------- Sesi agen pencari kerja (seperti cron) ---------------- */

/** Durasi sesi agen yang bisa dipilih (menit). Pendek supaya mudah didemokan. */
export const RUN_DURATIONS = [15, 30, 60, 120, 240, 480, 720];
const WEEK = 7 * DAY;

export type AgentRun = {
  id: string;
  title: string;
  category: CategoryCode;
  desc: string | null;
  startAt: number;
  durationMin: number;
  weekly: boolean;
  maxKm: number;
  minBudget: number | null;
};

/** Validasi sesi agen dari penyedia: jenis pekerjaan, deskripsi (Jasa lainnya), waktu mulai, durasi, jarak, budget. */
export function parseRun(b: Record<string, unknown>, now = Date.now()): Omit<AgentRun, "id"> {
  if (!isCategory(b.category)) throw new InputError("category", "Pilih jenis pekerjaan.");
  const category = b.category;
  const desc = str(b.desc, 200) || null;
  if (category === "lainnya" && (desc?.length ?? 0) < 10) throw new InputError("desc", "Jelaskan pekerjaannya minimal 10 huruf.");
  const text = `${desc ?? ""}`;
  if (BANNED.test(text)) throw new InputError("desc", "Jasa ini tidak diizinkan di Oper.");
  if (hasContact(text)) throw new InputError("desc", "Jangan cantumkan nomor HP, email, atau akun medsos.");
  const startAt = typeof b.startAt === "number" && Number.isFinite(b.startAt) ? Math.max(now, Math.round(b.startAt)) : now;
  if (startAt > now + 60 * DAY) throw new InputError("startAt", "Jadwal maksimal 60 hari ke depan.");
  const durationMin = typeof b.durationMin === "number" && RUN_DURATIONS.includes(b.durationMin) ? b.durationMin : null;
  if (durationMin == null) throw new InputError("durationMin", "Pilih lama agen mencari.");
  const maxKm = typeof b.maxKm === "number" && b.maxKm >= 0.5 && b.maxKm <= 30 ? Math.round(b.maxKm * 10) / 10 : 5;
  const minBudget = typeof b.minBudget === "number" && b.minBudget > 0 ? Math.min(50_000_000, Math.round(b.minBudget)) : null;
  const title = category === "lainnya" ? `Cari: ${desc!.slice(0, 50)}` : `Cari pekerjaan ${catLabel(category).toLowerCase()}`;
  return { title, category, desc, startAt, durationMin, weekly: b.weekly === true, maxKm, minBudget };
}

type RunRow = { id: string; title: string; category: CategoryCode; descr: string | null; start_ms: number; duration_min: number; weekly: boolean; max_km: number; min_budget: number | null };
const toRun = (r: RunRow): AgentRun => ({ id: r.id, title: r.title, category: r.category, desc: r.descr, startAt: Number(r.start_ms), durationMin: r.duration_min, weekly: r.weekly, maxKm: r.max_km, minBudget: r.min_budget });

export async function listRuns(q: Query, providerId: string) {
  const rows = await q<RunRow>(
    `SELECT id, title, category, descr, extract(epoch FROM start_at) * 1000 AS start_ms, duration_min, weekly, max_km, min_budget FROM agent_runs WHERE provider_id = $1 ORDER BY start_at`,
    [providerId],
  );
  return rows.map(toRun);
}
export async function createRun(q: Query, providerId: string, r: Omit<AgentRun, "id">) {
  const id = rid("ar_");
  await q(
    `INSERT INTO agent_runs (id, provider_id, title, category, descr, start_at, duration_min, weekly, max_km, min_budget) VALUES ($1,$2,$3,$4,$5, to_timestamp($6 / 1000.0), $7,$8,$9,$10)`,
    [id, providerId, r.title, r.category, r.desc, r.startAt, r.durationMin, r.weekly, r.maxKm, r.minBudget],
  );
  return id;
}

/** Jendela aktif sesi (mingguan berulang dari waktu mulai). Kembalikan jendela yang memuat `t` atau berikutnya. */
export function windowAt(r: AgentRun, t: number): { start: number; end: number } | null {
  const len = r.durationMin * 60000;
  if (!r.weekly) return t < r.startAt + len ? { start: r.startAt, end: r.startAt + len } : null;
  const k = Math.max(0, Math.floor((t - r.startAt) / WEEK));
  const start = r.startAt + k * WEEK;
  return t < start + len ? { start, end: start + len } : { start: start + WEEK, end: start + WEEK + len };
}

/** Kapan sesi ini menemukan broadcast: saat sesi mulai (memindai yang masih terbuka) atau saat broadcast tayang di tengah sesi. */
export function foundBy(r: AgentRun, postAt: number): number | null {
  const w = windowAt(r, postAt);
  return w ? Math.max(postAt, w.start) : null;
}

export const runActive = (r: AgentRun, now = Date.now()) => {
  const w = windowAt(r, now);
  return !!w && w.start <= now;
};

/* ---------------- Inbox penyedia ---------------- */

type NeedRow = { id: string; requester_name: string; requester_id: string; category: CategoryCode | null; title: string; body: string; area: AreaCode; lat: number; lng: number; needed_text: string | null; budget: number | null; post_ms: number };
type SvcRow = { id: string; category: CategoryCode; title: string; aliases: string[]; price: number | null; unit: string | null };

export type InboxItem = {
  id: string;
  title: string;
  body: string;
  category: CategoryCode | null;
  requesterName: string;
  area: AreaCode;
  distanceKm: number;
  neededText: string | null;
  budget: number | null;
  postedAt: number;
  foundAt: number;
  runTitle: string;
  score: number;
  reasons: string[];
  draft: { serviceId: string | null; price: number | null; unit: string | null; when: string | null };
};

const words = (t: string) => t.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);

async function providerContext(q: Query, providerId: string) {
  const [p] = await q<{ lat: number | null; lng: number | null; base_area: AreaCode | null; user_id: string | null }>(`SELECT lat, lng, base_area, user_id FROM providers WHERE id = $1`, [providerId]);
  const svcs = await q<SvcRow>(
    `SELECT s.id, s.category, s.title, s.aliases,
            (SELECT min(price_min) FROM packages k WHERE k.service_id = s.id) AS price,
            (SELECT unit FROM packages k WHERE k.service_id = s.id AND price_min IS NOT NULL ORDER BY price_min LIMIT 1) AS unit
     FROM services s WHERE s.provider_id = $1 AND s.status = 'active'`,
    [providerId],
  );
  const loc: LatLng = p?.lat != null && p?.lng != null ? { lat: p.lat, lng: p.lng } : AREA_CENTER[p?.base_area ?? "ganesha"];
  return { loc, svcs, userId: p?.user_id ?? null };
}

/** Layanan penyedia untuk draf penawaran: kategori sama, termurah. */
function draftFor(n: NeedRow, svcs: SvcRow[]) {
  const svc = svcs.filter((x) => x.category === n.category).sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))[0] ?? null;
  const price = svc?.price ?? n.budget;
  return { svc, draft: { serviceId: svc?.id ?? null, price, unit: svc?.unit ?? null, when: n.needed_text } };
}

/** Apakah broadcast cocok dengan jenis pekerjaan sesi agen. */
function fits(n: NeedRow, r: AgentRun) {
  if (r.category !== "lainnya") return n.category === r.category;
  const need = new Set(words(`${n.title} ${n.body}`));
  return words(`${r.desc ?? ""}`).some((w) => need.has(w));
}

/** Broadcast yang ditemukan sesi agen penyedia, belum ditanggapi, maksimal 7 hari terakhir. */
export async function inbox(q: Query, providerId: string, now = Date.now()) {
  await rollWeekly(q, now);
  const runs = await listRuns(q, providerId);
  const ctx = await providerContext(q, providerId);
  const active = runs.some((r) => runActive(r, now));
  if (!runs.length) return { runs, items: [] as InboxItem[], hasServices: ctx.svcs.length > 0, activeNow: false };
  const rows = await q<NeedRow>(
    `SELECT n.id, n.requester_name, n.requester_id, n.category, n.title, n.body, n.area, n.lat, n.lng, n.needed_text, n.budget, extract(epoch FROM n.post_at) * 1000 AS post_ms
     FROM needs n
     WHERE n.status = 'open' AND n.post_at <= now() AND n.post_at > now() - interval '7 days'
       AND NOT EXISTS (SELECT 1 FROM need_responses r WHERE r.need_id = n.id AND r.provider_id = $1)
     ORDER BY n.post_at DESC LIMIT 200`,
    [providerId],
  );
  const items: InboxItem[] = [];
  for (const n of rows) {
    if (n.requester_id === ctx.userId) continue;
    const km = distanceKm(ctx.loc, { lat: n.lat, lng: n.lng });
    // Sesi paling awal yang cocok dan sudah menemukan broadcast ini.
    let best: { r: AgentRun; f: number } | null = null;
    for (const r of runs) {
      if (!fits(n, r) || km > r.maxKm || (r.minBudget && n.budget != null && n.budget < r.minBudget)) continue;
      const f = foundBy(r, Number(n.post_ms));
      if (f != null && f <= now && (!best || f < best.f)) best = { r, f };
    }
    if (!best) continue;
    const { svc, draft } = draftFor(n, ctx.svcs);
    const reasons = [best.r.category === "lainnya" ? `Cocok dengan "${best.r.desc}"` : `${catLabel(best.r.category)} sesuai jadwal agenmu`, `${kmText(km)} dari lokasimu`];
    let score = 55 + (km <= 1 ? 20 : km <= 3 ? 12 : 5);
    if (n.budget != null && svc?.price != null) {
      if (n.budget >= svc.price) {
        score += 20;
        reasons.push(`Budget ${rupiah(n.budget)} cukup untuk tarif mulai ${rupiah(svc.price)}${svc.unit ? "/" + svc.unit : ""}`);
      } else reasons.push(`Budget ${rupiah(n.budget)} di bawah tarif mulai ${rupiah(svc.price)}${svc.unit ? "/" + svc.unit : ""}`);
    } else if (n.budget != null) reasons.push(`Budget ${rupiah(n.budget)}`);
    if (n.needed_text) reasons.push(`Dibutuhkan ${n.needed_text}`);
    items.push({
      id: n.id,
      title: n.title,
      body: n.body,
      category: n.category,
      requesterName: n.requester_name,
      area: n.area,
      distanceKm: Math.round(km * 10) / 10,
      neededText: n.needed_text,
      budget: n.budget,
      postedAt: Number(n.post_ms),
      foundAt: best.f,
      runTitle: best.r.title,
      score: Math.min(100, score),
      reasons,
      draft,
    });
  }
  items.sort((a, b) => b.score - a.score || b.postedAt - a.postedAt);
  return { runs, items, hasServices: ctx.svcs.length > 0, activeNow: active };
}

/** Acc manual: penyedia mengirim penawaran. Percakapan live dibuat di server supaya muncul di Chat kedua pihak. */
export async function offer(q: Query, providerId: string, providerName: string, needId: string, b: { price: number | null; when: string | null; note: string | null }, now = Date.now()) {
  const ctx = await providerContext(q, providerId);
  const [n] = await q<NeedRow & { requester_live: string; status: string }>(
    `SELECT id, requester_name, requester_id, requester_live, category, title, body, area, lat, lng, needed_text, budget, status, extract(epoch FROM post_at) * 1000 AS post_ms FROM needs WHERE id = $1`,
    [needId],
  );
  if (!n || n.status !== "open" || Number(n.post_ms) > now) throw new InputError("need", "Kebutuhan ini sudah tidak tersedia.");
  if (n.requester_id === ctx.userId) throw new InputError("need", "Ini kebutuhanmu sendiri.");
  const m = draftFor(n, ctx.svcs);
  const [done] = await q(`SELECT 1 FROM need_responses WHERE need_id = $1 AND provider_id = $2`, [needId, providerId]);
  if (done) throw new InputError("need", "Kebutuhan ini sudah kamu tanggapi.");
  const convId = rid("lc_");
  const qid = rid("q_");
  const card = { category: n.category, text: n.body === n.title ? n.title : `${n.title}. ${n.body}`, areas: [n.area], routeFrom: null, routeTo: null, neededText: n.needed_text, duration: null, budget: n.budget };
  const conv: LiveConv = {
    id: convId,
    serviceId: m.draft.serviceId,
    needId,
    requesterId: n.requester_live,
    requesterName: n.requester_name,
    providerId,
    providerName,
    messages: [
      { id: rid("m_"), by: "system", kind: "system", text: `${providerName} menawarkan bantuan untuk postingan Butuh-mu.`, at: now },
      { id: rid("m_"), by: "requester", kind: "need_card", card, at: now },
      { id: rid("m_"), by: "provider", kind: "text", text: b.note || `Halo kak, saya ${providerName}. Bisa bantu, ini penawarannya ya.`, at: now + 1 },
      { id: rid("m_"), by: "provider", kind: "quote", quoteId: qid, at: now + 2 },
    ],
    quotes: [{ id: qid, price: b.price, unit: m.draft.unit, when: b.when ?? n.needed_text, note: null, status: "sent", by: "provider", at: now + 2 }],
    job: null,
    feedback: null,
    orderReq: null,
  };
  await q(`INSERT INTO live_convs (id, requester_id, provider_id, data, updated_at) VALUES ($1,$2,$3,$4::jsonb,$5)`, [convId, conv.requesterId, providerId, JSON.stringify({ ...conv, updatedAt: now }), now]);
  await q(`INSERT INTO need_responses (need_id, provider_id, action, price, conv_id) VALUES ($1,$2,'offer',$3,$4)`, [needId, providerId, b.price, convId]);
  return { convId };
}

/**
 * Id penyedia untuk akun berperan penyedia. Akun penyedia baru yang belum menambah layanan
 * dibuatkan profil minimal (belum tampil publik: consent_at kosong) supaya bisa langsung menjadwalkan agen.
 */
export async function ensureProvider(q: Query, u: SessionUser): Promise<string | null> {
  if (u.providerId) return u.providerId;
  if (u.role !== "provider") return null;
  const [ex] = await q<{ id: string }>(`SELECT id FROM providers WHERE user_id = $1`, [u.id]);
  if (ex) return ex.id;
  const id = `p-${randomBytes(6).toString("hex")}`;
  await q(`INSERT INTO providers (id, user_id, name, base_area, areas, lat, lng) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7) ON CONFLICT (user_id) DO NOTHING`, [id, u.id, u.name, u.area, JSON.stringify([u.area]), u.loc?.lat ?? null, u.loc?.lng ?? null]);
  const [row] = await q<{ id: string }>(`SELECT id FROM providers WHERE user_id = $1`, [u.id]);
  return row?.id ?? null;
}
