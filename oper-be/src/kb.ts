import type { CategoryCode } from "./domain";
import type { Service } from "./seed";

/**
 * Knowledge base layanan: aturan bersama untuk pendaftaran penyedia, uji agen, dan validasi server.
 * Prinsip: setiap isian punya pemakai; kosong = "belum disebut" (bukan nol); tidak ada kontak di isian.
 */

/** Field layanan yang bisa ditanyakan peminta. Dipakai kartu kelengkapan dan tombol "Isi sekarang". */
export type KbField = "price" | "leadTime" | "pickup" | "extraFees" | "schedule" | "faq" | "minOrder" | "terms" | "payment";

export const FIELD_LABEL: Record<KbField, string> = {
  price: "Tarif",
  leadTime: "Lama pengerjaan",
  pickup: "Jemput / datang",
  extraFees: "Biaya tambahan",
  schedule: "Jadwal",
  faq: "FAQ",
  minOrder: "Minimal pesanan",
  terms: "Syarat",
  payment: "Metode bayar",
};

/** Apakah field sudah punya jawaban (termasuk jawaban tegas "tidak ada"). */
export function hasField(s: Pick<Service, "packages" | "pickup" | "extraFees" | "schedule" | "faq" | "minOrder" | "terms" | "paymentMethods">, f: KbField): boolean {
  switch (f) {
    case "price":
      return s.packages.some((p) => p.priceMin != null);
    case "leadTime":
      return s.packages.some((p) => !!p.leadTime);
    case "pickup":
      return s.pickup !== null && s.pickup !== undefined;
    case "extraFees":
      return Array.isArray(s.extraFees);
    case "schedule":
      return !!s.schedule && s.schedule.length > 0;
    case "faq":
      return s.faq.filter((x) => x.q.trim() && x.a.trim()).length >= 2;
    case "minOrder":
      return !!s.minOrder;
    case "terms":
      return !!s.terms;
    case "payment":
      return (s.paymentMethods ?? []).length > 0;
  }
}

/** 7 pertanyaan umum yang menentukan "agen bisa menjawab n dari 7". */
export const CORE_FIELDS: KbField[] = ["price", "leadTime", "pickup", "extraFees", "schedule", "faq", "payment"];

export function completeness(s: Parameters<typeof hasField>[0]) {
  const missing = CORE_FIELDS.filter((f) => !hasField(s, f));
  return { done: CORE_FIELDS.length - missing.length, total: CORE_FIELDS.length, missing };
}

/**
 * Bank pertanyaan per kategori. `field` = dijawab oleh isian terstruktur (dipakai uji agen);
 * tanpa `field` = diusulkan sebagai FAQ yang dijawab penyedia sendiri.
 */
export type BankQ = { q: string; field?: KbField };

const COMMON: BankQ[] = [
  { q: "Tarifnya berapa?", field: "price" },
  { q: "Buka jam berapa?", field: "schedule" },
  { q: "Ada biaya tambahan?", field: "extraFees" },
  { q: "Bayarnya bisa pakai apa?", field: "payment" },
];

export const QUESTION_BANK: Record<CategoryCode, BankQ[]> = {
  laundry: [{ q: "Berapa lama selesai?", field: "leadTime" }, { q: "Bisa dijemput ke kos?", field: "pickup" }, { q: "Minimal berapa kg?", field: "minOrder" }, { q: "Ada layanan express?" }, { q: "Pakai deterjen/pewangi apa?" }, { q: "Kalau ada baju luntur atau rusak bagaimana?" }],
  angkut: [{ q: "Bisa datang ke lokasi?", field: "pickup" }, { q: "Sudah termasuk tenaga angkut?" }, { q: "Bisa angkut naik-turun tangga?" }, { q: "Biayanya kalau di luar area berapa?" }, { q: "Perlu pesan berapa hari sebelumnya?" }],
  jastip: [{ q: "Berapa lama sampai?", field: "leadTime" }, { q: "Maksimal berapa titipan?" }, { q: "Ongkos per titik berapa?" }, { q: "Uang barangnya dibayar di depan?" }],
  tebengan: [{ q: "Titik jemputnya di mana?", field: "pickup" }, { q: "Boleh bawa barang?" }, { q: "Patungannya berapa?" }, { q: "Berangkat jam berapa?" }],
  servis: [{ q: "Berapa lama pengerjaan?", field: "leadTime" }, { q: "Bisa datang ke kos?", field: "pickup" }, { q: "Cek kerusakan bayar?" }, { q: "Ada garansi?" }, { q: "Bisa ditunggu?" }],
  les: [{ q: "Online atau datang?", field: "pickup" }, { q: "Mata pelajaran atau tingkat apa saja?" }, { q: "Berapa lama per sesi?" }, { q: "Ada sesi percobaan?" }],
  print: [{ q: "Selesai berapa lama?", field: "leadTime" }, { q: "Format file apa saja?" }, { q: "Harga warna vs hitam-putih?" }, { q: "Bisa diambil jam berapa?" }],
  tukang: [{ q: "Bisa datang ke lokasi?", field: "pickup" }, { q: "Bahannya dari siapa?" }, { q: "Survei dulu bayar?" }, { q: "Bisa hari Minggu?" }],
  jahit: [{ q: "Berapa lama selesai?", field: "leadTime" }, { q: "Bisa permak jas atau kebaya?" }, { q: "Ukur di tempat bisa?" }],
  lainnya: [{ q: "Bisa datang ke lokasi?", field: "pickup" }, { q: "Berapa lama pengerjaan?", field: "leadTime" }, { q: "Apa saja yang sudah termasuk?" }, { q: "Perlu janjian dulu?" }],
  bersih: [{ q: "Bisa datang ke lokasi?", field: "pickup" }, { q: "Alat dan sabun dari siapa?" }, { q: "Hitungannya per jam atau per ruangan?" }],
};

export const bankFor = (c: CategoryCode | null): BankQ[] => [...(c ? QUESTION_BANK[c] : []), ...COMMON];

/** Pertanyaan FAQ yang diusulkan (yang tidak dijawab isian terstruktur). */
export const faqSuggestions = (c: CategoryCode | null, already: string[] = []) => {
  const have = new Set(already.map((x) => x.trim().toLowerCase()));
  return (c ? QUESTION_BANK[c] : []).filter((x) => !x.field && !have.has(x.q.toLowerCase())).map((x) => x.q);
};

/** 3 pertanyaan contoh untuk uji agen: utamakan yang field-nya masih kosong supaya kekurangannya terlihat. */
export function previewQuestions(c: CategoryCode | null, s: Parameters<typeof hasField>[0]): BankQ[] {
  const qs = bankFor(c).filter((x) => x.field);
  const seen = new Set<string>();
  const uniq = qs.filter((x) => (seen.has(x.field!) ? false : (seen.add(x.field!), true)));
  const missing = uniq.filter((x) => !hasField(s, x.field!));
  const filled = uniq.filter((x) => hasField(s, x.field!));
  return [...missing, ...filled].slice(0, 3);
}

/** Kontak di isian publik: nomor HP, email, URL, atau handle. Server menolak isian yang memuatnya. */
const CONTACT = [/(\+?62|0)8[\d\s.\-]{7,14}\d/, /[\w.+-]+@[\w-]+\.[\w.]+/, /\bhttps?:\/\/|\bwww\.|\bwa\.me\b|\bbit\.ly\b/i, /\b(?:line|id line|ig|instagram|wa|whatsapp)\s*[:@]\s*@?[\w.]{3,}/i];
export const hasContact = (text: string) => CONTACT.some((re) => re.test(text));

/** Teks pencarian dari semua isian (judul, deskripsi, paket, FAQ, sebutan lain). */
export const searchText = (s: Pick<Service, "title" | "description" | "packages" | "faq" | "aliases" | "terms">) =>
  [s.title, s.description, s.terms ?? "", ...s.packages.flatMap((p) => [p.name, ...(p.includes ?? [])]), ...(s.aliases ?? []), ...s.faq.flatMap((f) => [f.q, f.a])].join(" ").toLowerCase();
