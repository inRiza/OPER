import { areaShort, catLabel, isOpenAt, rupiah, scheduleText } from "../domain";
import type { PublicService } from "../search";

/**
 * Kartu pengetahuan satu layanan: SATU bentuk yang dipakai semua prompt agen
 * (Agen Cari, Bantuan agen/Tanya AI, uji agen saat pendaftaran).
 * Aturan: field kosong ditulis "belum disebut"; biaya tambahan `[]` = "tidak ada biaya tambahan".
 * Kontak tidak pernah ada di sini (isian berkontak ditolak saat simpan).
 */
export const UNKNOWN = "belum disebut";
const STALE_MS = 30 * 24 * 60 * 60 * 1000;

type KSource = PublicService & { n: number };

export function pickupText(s: Pick<PublicService, "pickup_delivery" | "pickup_areas">) {
  if (s.pickup_delivery === true) return s.pickup_areas.length ? `ya, ke ${s.pickup_areas.map(areaShort).join(", ")}` : "ya";
  if (s.pickup_delivery === false) return "tidak, peminta datang ke lokasi penyedia";
  return UNKNOWN;
}

export function feesText(s: Pick<PublicService, "extra_fees">) {
  if (s.extra_fees == null) return UNKNOWN;
  if (!s.extra_fees.length) return "tidak ada biaya tambahan";
  return s.extra_fees.map((f) => `${f.name} ${f.amount != null ? `+${rupiah(f.amount)}` : "(nominal belum disebut)"}${f.condition ? ` (${f.condition})` : ""}`).join("; ");
}

export function serviceKnowledge(s: KSource, now = Date.now()) {
  return {
    n: s.n,
    judul: s.title,
    kategori: catLabel(s.category),
    penyedia: s.provider,
    area: s.areas.map(areaShort),
    rute: s.route,
    deskripsi: s.description ?? UNKNOWN,
    paket: s.packages.map((p) => ({
      nama: p.name,
      tarif: p.price_min ?? UNKNOWN,
      tarif_maks: p.price_max,
      satuan: p.unit,
      termasuk: p.includes.length ? p.includes : UNKNOWN,
      lama_pengerjaan: p.lead_time ?? UNKNOWN,
      catatan: p.note,
    })),
    minimal_pesanan: s.min_order ?? UNKNOWN,
    biaya_tambahan: feesText(s),
    jemput_atau_datang: pickupText(s),
    jadwal: s.schedule ? scheduleText(s.schedule) : UNKNOWN,
    buka_sekarang: isOpenAt(s.schedule),
    syarat: s.terms ?? UNKNOWN,
    tidak_melayani: s.not_served,
    metode_bayar: s.payment_methods.length ? s.payment_methods : UNKNOWN,
    faq: s.faq.map((f) => ({ tanya: f.q, jawab: f.a })),
    data: s.updated_at && now - s.updated_at > STALE_MS ? "diperbarui lebih dari 30 hari lalu, mungkin sudah berubah" : "terbaru",
    pekerjaan_selesai: s.completed_jobs,
    persen_rekomendasi: s.recommend_pct,
    median_balas_menit: s.reply_median_min,
  };
}

/** Semua nominal rupiah yang SAH untuk dikutip dari layanan ini (dipakai guard). */
export function knowledgeNumbers(s: PublicService, parse: (t: string) => number[]): number[] {
  return [
    ...s.packages.flatMap((p) => [p.price_min, p.price_max]),
    ...(s.extra_fees ?? []).map((f) => f.amount),
    ...s.faq.flatMap((f) => parse(f.a)),
    ...parse(s.terms ?? ""),
    ...parse(s.min_order ?? ""),
  ].filter((x): x is number => x != null);
}

/** Petunjuk tambahan untuk semua prompt agen tentang kartu pengetahuan. */
export const KNOWLEDGE_RULES = `- Nilai "${UNKNOWN}" berarti penyedia belum mengisinya: tulis "belum disebut, bisa ditanyakan lewat chat". Jangan menebak.
- "tidak ada biaya tambahan" berarti penyedia menyatakan tidak ada biaya tambahan.
- Jika kebutuhan pengguna termasuk "tidak_melayani" suatu jasa, jangan rekomendasikan jasa itu untuk kebutuhan tersebut.
- Jika pertanyaan dijawab oleh "faq", pakai jawaban FAQ itu apa adanya dan beri kutipan [n].
- Jika "data" menyebut mungkin sudah berubah, sebutkan agar dikonfirmasi lewat chat.`;
