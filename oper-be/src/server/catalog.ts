import { randomUUID } from "node:crypto";
import { AREAS, CATEGORIES, type AreaCode, type CategoryCode, type Slot } from "../domain";
import { hasContact, searchText } from "../kb";
import type { ExtraFee, Pkg, Provider, Service } from "../seed";
import type { Db, Query } from "./db";

/* ---------- Baris DB → objek domain ---------- */

type ProviderRow = { id: string; user_id: string | null; name: string; base_area: string | null; areas: AreaCode[]; reply_min: number | null; lat?: number | null; lng?: number | null; is_open: boolean; verified_by_team: boolean; completed: number; recommend_yes: number; recommend_total: number; is_seed: boolean; created_at: Date | string };
type ServiceRow = { id: string; provider_id: string; category: CategoryCode; title: string; description: string; areas: AreaCode[]; route_from: AreaCode | null; route_to: AreaCode | null; schedule: Slot[] | null; pickup: "yes" | "no" | "depends" | null; pickup_areas: AreaCode[]; terms: string | null; min_order: string | null; extra_fees: ExtraFee[] | null; not_served: string[]; payment_methods: string[]; aliases: string[]; faq: { q: string; a: string }[]; status: "active" | "paused"; created_at: Date | string; updated_at: Date | string };
type PackageRow = { service_id: string; name: string; price_min: number | null; price_max: number | null; unit: string | null; note: string | null; includes: string[]; lead_time: string | null };

const MONTH = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const ms = (d: Date | string) => new Date(d).getTime();

export function toProvider(r: ProviderRow): Provider {
  const d = new Date(r.created_at);
  return { id: r.id, name: r.name, verified: r.verified_by_team, completed: r.completed, recommendYes: r.recommend_yes, recommendTotal: r.recommend_total, replyMin: r.reply_min, joined: `${MONTH[d.getMonth()]} ${d.getFullYear()}`, baseArea: (r.base_area as AreaCode) ?? null, isSeed: r.is_seed, loc: r.lat != null && r.lng != null ? { lat: r.lat, lng: r.lng } : null };
}

export function toService(r: ServiceRow, pkgs: PackageRow[]): Service {
  return {
    id: r.id,
    providerId: r.provider_id,
    category: r.category,
    title: r.title,
    description: r.description,
    areas: r.areas,
    ...(r.route_from ? { routeFrom: r.route_from } : {}),
    ...(r.route_to ? { routeTo: r.route_to } : {}),
    schedule: r.schedule,
    packages: pkgs.map((p): Pkg => ({ name: p.name, priceMin: p.price_min, priceMax: p.price_max, unit: p.unit, ...(p.note ? { note: p.note } : {}), includes: p.includes, leadTime: p.lead_time })),
    pickup: r.pickup === "yes" ? true : r.pickup === "no" ? false : null,
    pickupAreas: r.pickup_areas,
    terms: r.terms,
    faq: r.faq,
    createdDaysAgo: Math.max(0, Math.floor((Date.now() - ms(r.created_at)) / 86_400_000)),
    minOrder: r.min_order,
    extraFees: r.extra_fees,
    notServed: r.not_served,
    paymentMethods: r.payment_methods,
    aliases: r.aliases,
    status: r.status,
    updatedAt: ms(r.updated_at),
  };
}

/** Katalog untuk satu pengguna: semua layanan aktif + layanan miliknya sendiri yang dijeda. */
export async function loadCatalog(q: Query, viewerProviderId: string | null) {
  const providers = await q<ProviderRow>(`SELECT * FROM providers ORDER BY created_at`);
  const rows = await q<ServiceRow>(`SELECT * FROM services WHERE status = 'active' OR provider_id = $1 ORDER BY created_at DESC`, [viewerProviderId ?? ""]);
  const pkgs = await q<PackageRow>(`SELECT * FROM packages ORDER BY service_id, pos`);
  const by = new Map<string, PackageRow[]>();
  for (const p of pkgs) by.set(p.service_id, [...(by.get(p.service_id) ?? []), p]);
  const ps = providers.map(toProvider);
  const locOf = new Map(ps.map((p) => [p.id, p.loc ?? null]));
  return { providers: ps, services: rows.map((r) => ({ ...toService(r, by.get(r.id) ?? []), loc: locOf.get(r.provider_id) ?? null })) };
}

export async function loadService(q: Query, id: string) {
  const [r] = await q<ServiceRow>(`SELECT * FROM services WHERE id = $1`, [id]);
  if (!r) return null;
  const pkgs = await q<PackageRow>(`SELECT * FROM packages WHERE service_id = $1 ORDER BY pos`, [id]);
  const [p] = await q<{ lat: number | null; lng: number | null }>(`SELECT lat, lng FROM providers WHERE id = $1`, [r.provider_id]);
  return { ...toService(r, pkgs), loc: p && p.lat != null && p.lng != null ? { lat: p.lat, lng: p.lng } : null };
}

/* ---------- Validasi isian ---------- */

export type ServiceInput = {
  category: CategoryCode;
  title: string;
  description: string;
  areas: AreaCode[];
  schedule: Slot[] | null;
  pickup: "yes" | "no" | "depends";
  pickupAreas: AreaCode[];
  packages: { name: string; priceMin: number | null; priceMax: number | null; unit: string | null; includes: string[]; leadTime: string | null }[];
  minOrder: string | null;
  extraFees: ExtraFee[] | null;
  notServed: string[];
  paymentMethods: string[];
  aliases: string[];
  faq: { q: string; a: string }[];
  terms: string | null;
  fieldSources: Record<string, "provider" | "ai_draft_confirmed">;
};

export class InputError extends Error {
  constructor(public field: string, message: string) {
    super(message);
  }
}

const isArea = (v: unknown): v is AreaCode => AREAS.some((a) => a.code === v);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const optStr = (v: unknown, max: number) => str(v, max) || null;
const strList = (v: unknown, n: number, max: number) => (Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, n) : []);
const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 100_000_000 ? Math.round(v) : null);
const slots = (v: unknown): Slot[] | null =>
  Array.isArray(v) && v.length
    ? v
        .filter((x): x is Slot => !!x && typeof x === "object" && Number.isInteger((x as Slot).dow) && /^\d{2}:\d{2}$/.test((x as Slot).start) && /^\d{2}:\d{2}$/.test((x as Slot).end))
        .slice(0, 21)
    : null;

/** Rapikan dan periksa isian dari klien. Melempar InputError dengan nama field yang salah. */
export function parseServiceInput(body: Record<string, unknown>): ServiceInput {
  const category = body.category as CategoryCode;
  if (!CATEGORIES.some((c) => c.code === category)) throw new InputError("category", "Pilih kategori jasa.");
  const title = str(body.title, 80);
  if (title.length < 3) throw new InputError("title", "Judul minimal 3 huruf.");
  const areas = Array.isArray(body.areas) ? (body.areas as unknown[]).filter(isArea) : [];
  if (!areas.length) throw new InputError("areas", "Pilih minimal satu area layanan.");
  const pickup = body.pickup === "yes" || body.pickup === "no" || body.pickup === "depends" ? body.pickup : null;
  if (!pickup) throw new InputError("pickup", "Pilih apakah kamu bisa menjemput/datang ke lokasi.");
  const packages = (Array.isArray(body.packages) ? (body.packages as Record<string, unknown>[]) : [])
    .map((p) => ({ name: str(p.name, 60), priceMin: int(p.priceMin), priceMax: int(p.priceMax), unit: optStr(p.unit, 20), includes: strList(p.includes, 8, 40), leadTime: optStr(p.leadTime, 60) }))
    .filter((p) => p.name)
    .slice(0, 8);
  if (!packages.length) throw new InputError("packages", "Tambahkan minimal satu paket. Tarif boleh dikosongkan kalau tergantung pesanan.");
  const extraFees =
    body.extraFees === null || body.extraFees === undefined
      ? null
      : (Array.isArray(body.extraFees) ? (body.extraFees as Record<string, unknown>[]) : []).map((f) => ({ name: str(f.name, 40), amount: int(f.amount), condition: optStr(f.condition, 80) })).filter((f) => f.name).slice(0, 6);
  const faq = (Array.isArray(body.faq) ? (body.faq as Record<string, unknown>[]) : []).map((f) => ({ q: str(f.q, 120), a: str(f.a, 400) })).filter((f) => f.q && f.a);
  if (faq.length > 8) throw new InputError("faq", "Maksimal 8 pertanyaan FAQ.");
  const input: ServiceInput = {
    category,
    title,
    description: str(body.description, 300),
    areas,
    schedule: slots(body.schedule),
    pickup,
    pickupAreas: Array.isArray(body.pickupAreas) ? (body.pickupAreas as unknown[]).filter(isArea) : [],
    packages,
    minOrder: optStr(body.minOrder, 60),
    extraFees,
    notServed: strList(body.notServed, 10, 40),
    paymentMethods: strList(body.paymentMethods, 6, 20),
    aliases: strList(body.aliases, 10, 30),
    faq,
    terms: optStr(body.terms, 200),
    fieldSources: body.fieldSources && typeof body.fieldSources === "object" ? (body.fieldSources as ServiceInput["fieldSources"]) : {},
  };
  // Tidak ada kontak di isian publik: percakapan selalu lewat chat Oper
  const texts: [string, string][] = [
    ["title", input.title],
    ["description", input.description],
    ["terms", input.terms ?? ""],
    ["minOrder", input.minOrder ?? ""],
    ...input.packages.flatMap((p): [string, string][] => [["packages", `${p.name} ${p.includes.join(" ")} ${p.leadTime ?? ""}`]]),
    ...(input.extraFees ?? []).map((f): [string, string] => ["extraFees", `${f.name} ${f.condition ?? ""}`]),
    ...input.faq.map((f): [string, string] => ["faq", `${f.q} ${f.a}`]),
    ["notServed", input.notServed.join(" ")],
    ["aliases", input.aliases.join(" ")],
  ];
  const bad = texts.find(([, t]) => hasContact(t));
  if (bad) throw new InputError(bad[0], "Isian tidak boleh memuat nomor HP, email, atau tautan. Peminta menghubungimu lewat chat Oper.");
  return input;
}

/* ---------- Simpan ---------- */

const J = (v: unknown) => JSON.stringify(v);

export async function saveService(d: Db, providerId: string, input: ServiceInput, id?: string, isSeed = false, createdAt?: Date) {
  const sid = id ?? `s-${randomUUID().slice(0, 12)}`;
  const st = searchText({ title: input.title, description: input.description, packages: input.packages.map((p) => ({ ...p, unit: p.unit })), faq: input.faq, aliases: input.aliases, terms: input.terms });
  await d.tx(async (q) => {
    await q(
      `INSERT INTO services (id, provider_id, category, title, description, areas, schedule, pickup, pickup_areas, terms, min_order, extra_fees, not_served, payment_methods, aliases, faq, field_sources, search_text, is_seed, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7::jsonb,$8,$9::jsonb,$10,$11,$12::jsonb,$13::jsonb,$14::jsonb,$15::jsonb,$16::jsonb,$17::jsonb,$18,$19,COALESCE($20::timestamptz, now()), now())
       ON CONFLICT (id) DO UPDATE SET category=$3, title=$4, description=$5, areas=$6::jsonb, schedule=$7::jsonb, pickup=$8, pickup_areas=$9::jsonb, terms=$10, min_order=$11, extra_fees=$12::jsonb,
         not_served=$13::jsonb, payment_methods=$14::jsonb, aliases=$15::jsonb, faq=$16::jsonb, field_sources=$17::jsonb, search_text=$18, updated_at=now()`,
      [sid, providerId, input.category, input.title, input.description, J(input.areas), input.schedule ? J(input.schedule) : null, input.pickup, J(input.pickupAreas), input.terms, input.minOrder, input.extraFees === null ? null : J(input.extraFees), J(input.notServed), J(input.paymentMethods), J(input.aliases), J(input.faq), J(input.fieldSources), st, isSeed, createdAt ? createdAt.toISOString() : null],
    );
    await q(`DELETE FROM packages WHERE service_id = $1`, [sid]);
    for (const [i, p] of input.packages.entries())
      await q(`INSERT INTO packages (service_id, pos, name, price_min, price_max, unit, includes, lead_time) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8)`, [sid, i, p.name, p.priceMin, p.priceMax, p.unit, J(p.includes), p.leadTime]);
  });
  return sid;
}
