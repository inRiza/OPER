import { AREAS, CATEGORIES, type AreaCode, type CategoryCode } from "@oper/be/domain";
import type { Filters } from "@oper/be/search";
import { jsonCall } from "./llm";
import type { ModelId } from "./models";
import { parseDraft, parseNeed, parseQuery, parseSchedule, redact, type NeedCard, type ServiceDraft } from "./parse";

export type Mode = "ai" | "rules";

const CATS = CATEGORIES.map((c) => c.code).join("|");
const AREA_LIST = AREAS.map((a) => `${a.code} (${a.label})`).join(", ");

const isCat = (v: unknown): v is CategoryCode => CATEGORIES.some((c) => c.code === v);
const isArea = (v: unknown): v is AreaCode => AREAS.some((a) => a.code === v);
const intOrNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.round(v) : null);

function numbersIn(text: string): number[] {
  const out: number[] = [];
  const t = text.toLowerCase();
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?(?![a-z])/g)) {
    const raw = m[1];
    let n = parseFloat(raw.includes(".") && raw.split(".")[1]?.length === 3 ? raw.replace(/\./g, "") : raw.replace(",", "."));
    if (m[2] === "rb" || m[2] === "ribu" || m[2] === "k") n *= 1000;
    if (m[2] === "jt" || m[2] === "juta") n *= 1_000_000;
    out.push(Math.round(n));
  }
  const slang: Record<string, number> = { gocap: 50000, goceng: 5000, ceban: 10000, cepek: 100000, noban: 20000 };
  for (const [w, v] of Object.entries(slang)) if (t.includes(w)) out.push(v);
  return out;
}

const inSource = (n: number | null, text: string) => (n == null ? null : numbersIn(text).includes(n) ? n : null);

const cache = new Map<string, Filters>();

export async function smartQuery(text: string, model: ModelId): Promise<{ filters: Filters; mode: Mode }> {
  const base = parseQuery(text);
  const key = `${model}:${text.trim().toLowerCase()}`;
  const hit = cache.get(key);
  if (hit) return { filters: hit, mode: "ai" };
  const out = await jsonCall<Record<string, unknown>>(
    `Ubah kueri pencarian jasa lokal (Indonesia/Inggris/campur, slang harga, typo) menjadi JSON dengan kunci:
category (salah satu: ${CATS} atau null), areas (array kode dari: ${AREA_LIST}; kosong jika tidak disebut),
max_price (integer rupiah atau null; "8rb"=8000, "gocap"=50000), unit (mis. "kg","trip" atau null),
pickup_delivery (true jika minta antar-jemput/datang ke lokasi, selain itu null), open_now (boolean),
q (kata kunci sisa yang bukan kategori/area/harga, atau null), is_question (true jika berbentuk pertanyaan/minta rekomendasi/perbandingan).
Jangan menebak angka yang tidak ditulis.`,
    text,
    3000,
    model,
  );
  if (!out) return { filters: base, mode: "rules" };
  const filters: Filters = {
    q: typeof out.q === "string" && out.q.trim().length > 2 ? out.q.trim() : null,
    category: isCat(out.category) ? out.category : base.category,
    areas: Array.isArray(out.areas) ? out.areas.filter(isArea) : base.areas,
    maxPrice: inSource(intOrNull(out.max_price), text) ?? base.maxPrice,
    unit: typeof out.unit === "string" ? out.unit : base.unit,
    pickup: out.pickup_delivery === true ? true : base.pickup,
    openNow: out.open_now === true || base.openNow,
    isQuestion: out.is_question === true || base.isQuestion,
  };
  cache.set(key, filters);
  if (cache.size > 500) cache.delete(cache.keys().next().value!);
  return { filters, mode: "ai" };
}

export async function smartNeed(raw: string, model: ModelId): Promise<{ card: NeedCard; mode: Mode; contacts: number }> {
  const { text, found } = redact(raw);
  const base = parseNeed(text);
  const out = await jsonCall<Record<string, unknown>>(
    `Rapikan postingan kebutuhan jasa lokal menjadi JSON dengan kunci:
category (salah satu: ${CATS} atau null), need_text (ringkas ≤ 140 karakter, kalimat sopan, tanpa kontak),
areas (array kode area dari: ${AREA_LIST}), route_from, route_to (kode area atau null),
needed_text (kapan dibutuhkan, mis. "Sabtu 08.00", atau null), duration_text (perkiraan durasi atau null),
budget (integer rupiah atau null).
Field yang tidak disebut WAJIB null. Jangan menebak angka. "pagi" = 08.00, "siang" = 12.00, "sore" = 16.00, "malam" = 19.00.`,
    text,
    6000,
    model,
  );
  if (!out) return { card: base, mode: "rules", contacts: found };
  const card: NeedCard = {
    category: isCat(out.category) ? out.category : base.category,
    text: typeof out.need_text === "string" && out.need_text.trim() ? out.need_text.trim().slice(0, 200) : base.text,
    areas: Array.isArray(out.areas) && out.areas.filter(isArea).length ? out.areas.filter(isArea) : base.areas,
    routeFrom: isArea(out.route_from) ? out.route_from : base.routeFrom,
    routeTo: isArea(out.route_to) ? out.route_to : base.routeTo,
    neededText: typeof out.needed_text === "string" ? out.needed_text : base.neededText,
    duration: typeof out.duration_text === "string" ? out.duration_text : null,
    budget: inSource(intOrNull(out.budget), text),
  };
  if (card.routeFrom && !card.areas.includes(card.routeFrom)) card.areas = [card.routeFrom, ...card.areas];
  return { card, mode: "ai", contacts: found };
}

export async function smartDraft(raw: string, category: CategoryCode | null, model: ModelId): Promise<{ draft: ServiceDraft; mode: Mode; contacts: number }> {
  const { text, found } = redact(raw);
  const base = parseDraft(text, category);
  const out = await jsonCall<Record<string, unknown>>(
    `Ubah cerita penyedia jasa lokal menjadi draf profil jasa JSON dengan kunci:
category (salah satu: ${CATS}), title (≤ 60 karakter, jelas), description (≤ 300 karakter, tanpa kontak),
packages (array {name, price_min integer rupiah atau null, unit atau null}), areas (array kode dari: ${AREA_LIST}),
schedule_text (mis. "senin-sabtu 08-20" atau null), pickup_delivery (true/false/null), terms (syarat singkat atau null),
questions (array pertanyaan singkat untuk field yang tidak disebut, mis. "Tarif per kg berapa?").
Jangan mengarang tarif, area, atau jadwal. Token [KONTAK_n] jangan dimasukkan ke field mana pun.${category ? ` Kategori yang dipilih: ${category}.` : ""}`,
    text,
    10000,
    model,
  );
  if (!out) return { draft: base, mode: "rules", contacts: found };
  const pk = Array.isArray(out.packages)
    ? (out.packages as Record<string, unknown>[]).slice(0, 6).map((p) => ({
        name: String(p.name ?? "Paket").slice(0, 40),
        priceMin: inSource(intOrNull(p.price_min), text),
        unit: typeof p.unit === "string" ? p.unit : null,
      }))
    : base.packages;
  const clean = (s: unknown) => (typeof s === "string" ? s.replace(/\[KONTAK_\d+\]/g, "").trim() : "");
  const draft: ServiceDraft = {
    category: isCat(out.category) ? out.category : base.category,
    title: clean(out.title).slice(0, 60) || base.title,
    description: clean(out.description).slice(0, 300) || base.description,
    packages: pk,
    areas: Array.isArray(out.areas) ? out.areas.filter(isArea) : base.areas,
    schedule: typeof out.schedule_text === "string" ? parseSchedule(out.schedule_text) ?? base.schedule : base.schedule,
    pickup: typeof out.pickup_delivery === "boolean" ? out.pickup_delivery : base.pickup,
    terms: clean(out.terms) || base.terms,
    questions: Array.isArray(out.questions) ? out.questions.filter((q): q is string => typeof q === "string").slice(0, 4) : base.questions,
  };
  return { draft, mode: "ai", contacts: found };
}
