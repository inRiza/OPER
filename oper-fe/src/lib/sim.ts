import { isOpenAt, rupiah } from "@oper/be/domain";
import { provider, type Service } from "@oper/be/seed";

/**
 * SIMULASI balasan penyedia untuk demo "Agen menanyakan ke penyedia".
 * Belum ada penyedia sungguhan yang online, jadi balasan dibuat dari data jasanya
 * (tarif, jadwal, antar-jemput, syarat) dengan variasi yang bisa ditebak per urutan:
 *   urutan 1 → cepat membalas, bisa hari ini
 *   urutan 2 → membalas, bisa hari ini lebih malam
 *   urutan 3 → membalas paling lambat, hari ini penuh, menawarkan besok
 * Tidak ada angka yang dikarang di luar tarif yang ditulis penyedia.
 */
export type SimAnswer = { delay: number; text: string; quote: { price: number | null; unit: string | null; when: string | null; note: string | null } };

const DELAYS = [2200, 3800, 5600];
const WHEN_TODAY = ["Hari ini 17.00", "Hari ini 19.30"];

export function simAnswer(s: Service, i: number, ask: string): SimAnswer {
  // paket termurah, sama dengan "tarif mulai" yang disebut agen
  const pkg = [...s.packages].filter((p) => p.priceMin != null).sort((a, b) => a.priceMin! - b.priceMin!)[0] ?? null;
  const unit = pkg?.unit ?? null;
  const kg = ask.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  const qty = unit === "kg" ? (kg ? Math.max(1, Math.round(parseFloat(kg[1].replace(",", ".")))) : 3) : 1;
  const wantsPickup = /jemput|antar|ambil ke|datang/i.test(ask);
  const pickupFee = wantsPickup && s.pickup == null ? 5000 : 0;
  const price = pkg?.priceMin != null ? pkg.priceMin * qty + pickupFee : null;
  const full = i >= 2 || isOpenAt(s.schedule) === false;
  const when = full ? "Besok 09.00" : WHEN_TODAY[i] ?? WHEN_TODAY[1];
  const qtyLabel = unit ? `${qty} ${unit}` : "permintaan kakak";

  const pickupText = !wantsPickup ? "" : s.pickup === true ? " Bisa saya jemput ke lokasi kakak." : s.pickup === false ? " Untuk jemput belum bisa kak, barangnya diantar ke tempat saya ya." : " Jemput bisa, tambah Rp5.000.";
  const opener = full ? "Halo kak, hari ini sudah penuh, tapi besok pagi bisa." : "Halo kak, bisa.";
  const priceText = price != null ? ` Untuk ${qtyLabel} totalnya ${rupiah(price)}, ${when.toLowerCase()}.` : ` Tarifnya tergantung barangnya kak, nanti saya cek dulu. Bisa ${when.toLowerCase()}.`;

  return {
    delay: DELAYS[i] ?? DELAYS[DELAYS.length - 1] + i * 1200,
    text: `${opener}${pickupText}${priceText}`,
    quote: { price, unit: unit ? qtyLabel : null, when, note: [pickupFee ? "termasuk jemput +Rp5.000" : null, s.terms].filter(Boolean).join(", ") || null },
  };
}

/** Pertanyaan pembuka yang diusulkan agen, disusun dari kebutuhan pengguna. */
export function suggestQuestion(need: string, place: string, pickup: boolean | null) {
  const asks = ["bisa kapan paling cepat", "kira-kira totalnya berapa"];
  if (pickup || /jemput|antar/i.test(need)) asks.push(`bisa dijemput ke ${place}`);
  return `Halo kak, saya lagi butuh ${need.replace(/[.?!\s]+$/, "")}. ${asks.join(", ").replace(/^./, (c) => c.toUpperCase())}?`;
}

export const providerName = (s: Service) => provider(s.providerId).name;
