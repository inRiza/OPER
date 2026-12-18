import { AREAS, CATEGORIES, type AreaCode, type CategoryCode, type Slot } from "../domain";

export type { Filters } from "../search";
import type { Filters } from "../search";

const CAT_WORDS: Record<CategoryCode, string[]> = {
  laundry: ["laundry", "londri", "laundri", "cuci baju", "setrika", "cucian", "bed cover", "cuci sepatu", "kiloan"],
  angkut: ["angkut", "pindahan", "pindah kos", "mobil bak", "pickup", "lemari", "kasur"],
  jastip: ["jastip", "titip", "antar barang", "kurir", "anter", "dokumen"],
  tebengan: ["tebengan", "nebeng", "tebeng", "boncengan", "carpool"],
  servis: ["servis", "service", "laptop", "hp", "lcd", "baterai", "thermal", "install ulang"],
  bersih: ["bersih", "bersih-bersih", "beberes", "cleaning", "pel", "sofa"],
  tukang: ["tukang", "pasang", "gorden", "rak", "lampu", "kipas", "dispenser", "perbaikan"],
  les: ["les", "tutor", "privat", "bimbel", "belajar", "matematika", "inggris"],
  print: ["print", "printing", "fotokopi", "fotocopy", "jilid", "cetak"],
  jahit: ["jahit", "permak", "resleting", "vermak", "potong celana"],
  // Jasa di luar 10 kategori: tidak ditebak dari kata kunci, dipilih penyedia sendiri.
  lainnya: [],
};

const AREA_WORDS: Record<AreaCode, string[]> = {
  ganesha: ["ganesha", "ganesa", "tamansari", "itb"],
  dago: ["dago", "dg"],
  cisitu: ["cisitu", "lebak gede", "lebakgede", "sangkuriang"],
  sekeloa: ["sekeloa", "skeloa"],
  tubagus: ["tubagus", "tubagus ismail", "tubis"],
  pelesiran: ["pelesiran"],
  cigadung: ["cigadung"],
  jatinangor: ["jatinangor", "jatinangor", "nangor", "sayang", "cikuda", "hegarmanah"],
};

const SLANG: Record<string, number> = { gocap: 50000, goceng: 5000, ceban: 10000, cepek: 100000, gopek: 500, noban: 20000, sejuta: 1000000 };
export function parseMoney(t: string): number | null {
  const s = t.toLowerCase();
  for (const [w, v] of Object.entries(SLANG)) if (new RegExp(`\\b${w}\\b`).test(s)) return v;
  const m = s.match(/(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?\b/);
  if (!m) return null;
  let n = parseFloat(m[1].replace(/\.(?=\d{3}\b)/g, "").replace(",", "."));
  const suf = m[2];
  if (suf === "rb" || suf === "ribu" || suf === "k") n *= 1000;
  else if (suf === "jt" || suf === "juta") n *= 1_000_000;
  else if (n < 1000) return null;
  return Math.round(n);
}

function findCategory(s: string): CategoryCode | null {
  let best: [CategoryCode | null, number] = [null, 0];
  for (const c of CATEGORIES) {
    const hit = CAT_WORDS[c.code].filter((w) => s.includes(w)).reduce((a, w) => a + w.length, 0);
    if (hit > best[1]) best = [c.code, hit];
  }
  return best[0];
}

function findAreas(s: string): AreaCode[] {
  return AREAS.filter((a) => AREA_WORDS[a.code].some((w) => new RegExp(`\\b${w}\\b`).test(s))).map((a) => a.code);
}

export function parseQuery(text: string): Filters {
  const s = ` ${text.toLowerCase()} `;
  let maxPrice: number | null = null;
  let unit: string | null = null;
  const under = s.match(/(?:di ?bawah|dibawah|max|maks(?:imal)?|<=?|kurang dari|budget|paling mahal)\s*(rp\.?\s*)?([\d.,]+\s*(?:rb|ribu|k|jt|juta)?|gocap|goceng|ceban|cepek|noban)(?:\s*\/\s*(\w+))?/);
  if (under) {
    maxPrice = parseMoney(under[2]);
    unit = under[3] ?? null;
  }
  const pickup = /antar[ -]?jemput|jemput|diantar|delivery|datang ke|ke kos|panggilan/.test(s) ? true : null;
  const openNow = /buka sekarang|sekarang|hari ini|malam ini/.test(s);
  const isQuestion = /\?|^\s*(mana|yang mana|apa|gimana|bagaimana|rekomendasi|saran|bandingin|bandingkan|enaknya|paling)\b/.test(text.toLowerCase().trim()) || /\b(paling (murah|cepat|bagus|cocok)|mending|rekomendasi)\b/.test(s);
  const category = findCategory(s);
  const areas = findAreas(s);
  let q = s;
  if (category) CAT_WORDS[category].forEach((w) => (q = q.replace(w, " ")));
  for (const a of areas) AREA_WORDS[a].forEach((w) => (q = q.replace(new RegExp(`\\b${w}\\b`, "g"), " ")));
  q = q
    .replace(/(di ?bawah|dibawah|max|maks(imal)?|kurang dari|budget|paling mahal)\s*(rp\.?\s*)?[\d.,]+\s*(rb|ribu|k|jt|juta)?(\s*\/\s*\w+)?/g, " ")
    .replace(/antar[ -]?jemput|buka sekarang|hari ini|sekarang/g, " ")
    .replace(/\b(yang|di|ke|dan|atau|mana|apa|ada|bisa|cari|butuh|deket|dekat|sini|kak|dong|yg|paling|murah|cocok|kalau|kalo|aku|saya|mau|untuk|buat|sekitar)\b/g, " ")
    .replace(/[?!.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { q: q.length >= 3 ? q : null, category, areas, maxPrice, unit, pickup, openNow, isQuestion };
}

export type NeedCard = {
  category: CategoryCode | null;
  text: string;
  areas: AreaCode[];
  routeFrom: AreaCode | null;
  routeTo: AreaCode | null;
  neededText: string | null;
  duration: string | null;
  budget: number | null;
};

const DAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];

export function parseWhen(s: string): string | null {
  const t = s.toLowerCase();
  const day = DAYS.find((d) => new RegExp(`\\b${d}\\b`).test(t));
  const rel = t.match(/\b(hari ini|besok|lusa|nanti malam|secepatnya|minggu depan)\b/)?.[1];
  const part = t.match(/\b(pagi|siang|sore|malam)\b/)?.[1];
  const clock = t.match(/\bjam\s*(\d{1,2})(?:[.:](\d{2}))?/);
  const parts: string[] = [];
  if (day) parts.push(day[0].toUpperCase() + day.slice(1));
  else if (rel) parts.push(rel[0].toUpperCase() + rel.slice(1));
  if (clock) parts.push(`${clock[1].padStart(2, "0")}.${clock[2] ?? "00"}`);
  else if (part) parts.push({ pagi: "08.00", siang: "12.00", sore: "16.00", malam: "19.00" }[part]!);
  return parts.length ? parts.join(" ") : null;
}

export function parseNeed(text: string): NeedCard {
  const s = text.toLowerCase();
  const areas = findAreas(s);
  const route = s.match(/(?:dari\s+)?(\w[\w ]*?)\s*(?:ke|→|->|-)\s*(\w[\w ]*?)(?:[,.]|\s+(?:fee|budget|sabtu|minggu|senin|selasa|rabu|kamis|jumat|besok|jam|pagi|siang|sore|malam)|$)/);
  let routeFrom: AreaCode | null = null;
  let routeTo: AreaCode | null = null;
  if (route) {
    const a = findAreas(route[1]);
    const b = findAreas(route[2]);
    if (a.length && b.length) {
      routeFrom = a[a.length - 1];
      routeTo = b[0];
    }
  }
  const fee = s.match(/(?:fee|budget|bayar|upah|ongkos|harga)\s*(?:sekitar|±|kurang lebih)?\s*([^\s,]+(?:\s*(?:rb|ribu|k|jt))?)/);
  const budget = fee ? parseMoney(fee[1]) : parseMoney(s.replace(/\d+\s*(kg|jam|hari|lembar|kardus|kamar|jendela)/g, ""));
  const dur = s.match(/(±?\s*\d+\s*(?:jam|menit|hari)|setengah hari|seharian|sebentar)/)?.[1] ?? null;
  return {
    category: findCategory(s),
    text: text.trim().replace(/\s+/g, " ").replace(/^butuh\s+/i, "Butuh ").slice(0, 200),
    areas: areas.length ? areas : [],
    routeFrom,
    routeTo,
    neededText: parseWhen(s),
    duration: dur ? dur.replace(/^±?\s*/, "±") : null,
    budget,
  };
}

export type ServiceDraft = {
  category: CategoryCode | null;
  title: string;
  description: string;
  packages: { name: string; priceMin: number | null; unit: string | null }[];
  areas: AreaCode[];
  schedule: Slot[] | null;
  pickup: boolean | null;
  terms: string | null;
  questions: string[];
};

export function parseSchedule(s: string): Slot[] | null {
  const t = s.toLowerCase();
  const range = t.match(/(senin|selasa|rabu|kamis|jumat|sabtu|minggu)\s*[-–s.d]+\s*(senin|selasa|rabu|kamis|jumat|sabtu|minggu)/);
  const hours = t.match(/(?:jam\s*)?(\d{1,2})(?:[.:]\d{2})?\s*[-–]\s*(\d{1,2})(?:[.:]\d{2})?/);
  const every = /setiap hari|tiap hari|buka terus|24 jam/.test(t);
  if (!range && !every && !hours) return null;
  let days: number[] = [0, 1, 2, 3, 4, 5, 6];
  if (range) {
    const a = DAYS.indexOf(range[1]);
    const b = DAYS.indexOf(range[2]);
    days = [];
    for (let d = a; ; d = (d + 1) % 7) {
      days.push(d);
      if (d === b || days.length > 7) break;
    }
  }
  const start = hours ? `${hours[1].padStart(2, "0")}:00` : "08:00";
  const end = hours ? `${hours[2].padStart(2, "0")}:00` : "20:00";
  return days.map((dow) => ({ dow, start, end }));
}

export function parseDraft(text: string, hint?: CategoryCode | null): ServiceDraft {
  const s = text.toLowerCase();
  const category = hint ?? findCategory(s);
  const pk: ServiceDraft["packages"] = [];
  const re = /([a-z][a-z \-]{2,30}?)\s*(?:rp\.?\s*)?(\d+(?:[.,]\d+)?)\s*(rb|ribu|k)?\s*(?:\/\s*(kg|trip|jam|sesi|item|lembar|unit|pasang|orang|hari))?/g;
  for (const m of s.matchAll(re)) {
    const price = parseMoney(`${m[2]}${m[3] ?? ""}`);
    if (!price || price < 500) continue;
    const name = m[1].replace(/\b(dan|atau|cuma|hanya|mulai|harga|tarif|,)\b/g, "").trim();
    if (name.length < 3 || /^(wa|hp|no|min|minimal)\b/.test(name)) continue;
    pk.push({ name: name[0].toUpperCase() + name.slice(1), priceMin: price, unit: m[4] ?? null });
  }
  const areas = findAreas(s);
  const schedule = parseSchedule(s);
  const pickup = /antar[ -]?jemput|bisa ke kos|datang ke|panggilan|diantar|jemput/.test(s) ? true : null;
  const terms = s.match(/(min(?:imal)?\.?\s*\d+\s*\w+|dp\s*\d+%|garansi\s*\d+\s*\w+)/)?.[1] ?? null;
  const catName = CATEGORIES.find((c) => c.code === category)?.label ?? "Jasa";
  const names = pk.map((p) => p.name.toLowerCase()).slice(0, 2);
  // "Laundry kiloan" sudah menyebut kategorinya: jangan jadi "Laundry: laundry kiloan".
  const title = (!names.length ? catName : names[0].startsWith(catName.toLowerCase()) ? names.join(" & ") : `${catName}: ${names.join(" & ")}`).slice(0, 60);
  const questions: string[] = [];
  if (!pk.length) questions.push("Tarifnya berapa?");
  if (!areas.length) questions.push("Melayani area mana saja?");
  if (!schedule) questions.push("Buka hari dan jam berapa?");
  if (pickup === null) questions.push("Bisa antar-jemput / datang ke lokasi?");
  return {
    category,
    title: title[0].toUpperCase() + title.slice(1),
    description: stripContacts(text).slice(0, 300),
    packages: pk.slice(0, 5),
    areas,
    schedule,
    pickup,
    terms: terms ? terms[0].toUpperCase() + terms.slice(1) : null,
    questions,
  };
}

/** Buang token [KONTAK_n] beserta kata pengantarnya ("wa", "hubungi", "telp") dan tanda baca yang menggantung. */
export function stripContacts(text: string): string {
  return text
    .replace(/(?:\b(?:wa|whatsapp|hubungi|kontak|telp|telepon|hp|dm|chat|ig|instagram|line)\b[\s:.]*)?\[KONTAK_\d+\]/gi, "")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/([,;])(?:\s*[,;])+/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/^[\s,;.]+|[\s,;]+$/g, "")
    .trim();
}

export function redact(text: string): { text: string; found: number } {
  let n = 0;
  const out = text
    .replace(/(\+62|62|0)8[\d\s.\-]{7,14}\d/g, () => `[KONTAK_${++n}]`)
    .replace(/\b(?:line|id line|ig|instagram)\s*[:@]?\s*@?[\w.]{3,}/gi, () => `[KONTAK_${++n}]`)
    .replace(/@[\w.]{3,}/g, () => `[KONTAK_${++n}]`);
  return { text: out, found: n };
}

/** Semua angka di teks, dengan sufiks rupiah ("7rb" → 7000) dan slang ("goceng"). Dipakai untuk memvalidasi angka dari AI. */
export function numbersIn(text: string): number[] {
  const out: number[] = [];
  const t = text.toLowerCase();
  for (const m of t.matchAll(/(\d+(?:[.,]\d+)?)\s*(rb|ribu|k|jt|juta)?(?![a-z])/g)) {
    const raw = m[1];
    let n = parseFloat(raw.includes(".") && raw.split(".")[1]?.length === 3 ? raw.replace(/\./g, "") : raw.replace(",", "."));
    if (m[2] === "rb" || m[2] === "ribu" || m[2] === "k") n *= 1000;
    if (m[2] === "jt" || m[2] === "juta") n *= 1_000_000;
    out.push(Math.round(n));
  }
  for (const [w, v] of Object.entries(SLANG)) if (t.includes(w)) out.push(v);
  return out;
}

/**
 * Buang batas budget dari pesan yang akan dikirim ke penyedia ("< 8rb/kg", "maks 50rb", "budget 30rb").
 * Budget maksimal peminta tidak pernah dikirim ke penyedia (AG-02).
 */
export function stripBudget(text: string): { text: string; removed: boolean } {
  const money = String.raw`(?:rp\.?\s*)?\d+(?:[.,]\d+)?\s*(?:rb|ribu|k|jt|juta)?(?:\s*\/\s*[a-z]+)?`;
  const re = new RegExp(String.raw`(?:,\s*)?(?:(?:dengan\s+)?(?:budget|bujet|anggaran|dana)(?:\s*(?:ku|nya|saya|aku))?\s*(?:maks(?:imal)?|max|cuma|hanya|sekitar|kurang dari|di ?bawah)?\s*:?\s*|(?:maks(?:imal)?|max|kurang dari|di ?bawah|paling mahal|tidak lebih dari|ga lebih dari)\s*:?\s*|[<≤]\s*=?\s*)${money}`, "gi");
  const out = text.replace(re, "").replace(/\s+([,.?!])/g, "$1").replace(/\s{2,}/g, " ").trim();
  return { text: out, removed: out !== text.trim() };
}

/** Field penawaran yang bisa ditanyakan ulang ke penyedia. */
export type FollowupKey = "total" | "earliest" | "pickup";
const FOLLOWUP: Record<FollowupKey, string> = {
  total: "totalnya jadi berapa?",
  earliest: "paling cepat bisa kapan?",
  pickup: "kalau dijemput ada biaya tambahan?",
};
/** Draf pertanyaan susulan "Tanyakan yang belum disebut" dari field yang belum disebut. Tidak pernah memuat budget. */
export function followupText(missing: FollowupKey[]): string {
  const parts = missing.map((k) => FOLLOWUP[k]);
  return parts.length ? `Kak, satu lagi: ${parts.join(" Lalu ")}` : "";
}

/** Info kebutuhan yang dicek AG-02 sebelum Tanya ≤3. */
export type MissingKey = "qty" | "when" | "pickup" | "place" | "detail";

/** Gabungkan jawaban peminta ke pesan, dalam kalimat biasa. */
export function withAnswers(clean: string, answers: { key: MissingKey; answer: string }[]): string {
  const lines = answers
    .filter((a) => a.answer.trim())
    .map(({ key, answer }) => {
      const a = answer.trim().replace(/[.\s]+$/, "");
      return key === "qty" ? `Jumlahnya ${a}.` : key === "when" ? `Butuhnya ${a.toLowerCase()}.` : key === "pickup" ? `${a}.` : key === "place" ? `Lokasinya ${a}.` : `Detailnya: ${a}.`;
    });
  return [clean.trim(), ...lines].join(" ").trim();
}
