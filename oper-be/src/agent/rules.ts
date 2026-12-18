import { rupiah, scheduleText } from "../domain";
import { UNKNOWN, feesText, knowledgeNumbers, pickupText } from "./knowledge";
import type { PublicService } from "../search";

export type Source = PublicService & { n: number; id: string };

const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

const price = (s: Source) => (s.price_from != null ? `${rupiah(s.price_from)}${s.packages.find((p) => p.price_min === s.price_from)?.unit ? "/" + s.packages.find((p) => p.price_min === s.price_from)!.unit : ""}` : null);

const STOP = new Set("yang dan apa ada bisa kak kakak untuk dengan berapa kalau aja nya pakai pake gimana bagaimana tidak gak mau boleh saya aku kamu ini itu juga sudah udah atau dong deh sih kah".split(" "));
const words = (t: string) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !STOP.has(w));

/** Jawaban FAQ yang paling mirip dengan pertanyaan (≥50% kata kunci cocok). */
function faqMatch(question: string, s: Source) {
  const qw = words(question);
  if (!qw.length) return null;
  let best: { a: string; score: number } | null = null;
  for (const f of s.faq) {
    const fw = new Set(words(f.q));
    // Skor = bagian kata kunci pertanyaan yang muncul di pertanyaan FAQ
    const hit = qw.filter((w) => fw.has(w)).length;
    const score = hit / qw.length;
    if (hit && score >= 0.5 && (!best || score > best.score)) best = { a: f.a, score };
  }
  return best?.a ?? null;
}

/** Jawaban dari isian terstruktur satu layanan; null bila pertanyaan tidak menyangkut field. */
function fieldAnswer(question: string, s: Source): string | null {
  const q = question.toLowerCase();
  const tag = `**${s.title}** [${s.n}]`;
  const ns = s.not_served.find((x) => x && q.includes(x.toLowerCase()));
  if (ns) return `${tag} tidak melayani ${ns}.`;
  if (/lama|selesai|berapa hari|berapa jam|express|kilat|sampai kapan/.test(q)) {
    const lt = s.packages.filter((p) => p.lead_time).map((p) => `${p.name}: ${p.lead_time}`);
    return lt.length ? `${tag}: ${lt.join("; ")}.` : `Lama pengerjaan ${tag} belum disebut, bisa ditanyakan lewat chat.`;
  }
  if (/biaya tambahan|ongkir|ongkos|biaya jemput|tambahan/.test(q)) return `Biaya tambahan ${tag}: ${feesText(s)}.`;
  if (/bayar|qris|transfer|tunai|cash/.test(q)) return s.payment_methods.length ? `${tag} menerima ${s.payment_methods.join(", ")}.` : `Metode bayar ${tag} belum disebut, bisa ditanyakan lewat chat.`;
  if (/jemput|antar|datang|ke kos|ke lokasi|online/.test(q)) {
    const t = pickupText(s);
    return t === UNKNOWN ? `Jemput/datang untuk ${tag} belum disebut, bisa ditanyakan lewat chat.` : `Jemput/datang ${tag}: ${t}.`;
  }
  if (/minimal|minimum/.test(q)) return s.min_order ? `Minimal pesanan ${tag}: ${s.min_order}.` : `Minimal pesanan ${tag} belum disebut.`;
  if (/jam|buka|tutup|hari apa/.test(q)) return s.schedule ? `Jadwal ${tag}: ${scheduleText(s.schedule)}.` : `Jadwal ${tag} belum disebut, bisa ditanyakan lewat chat.`;
  if (/tarif|harga|berapa|biaya/.test(q)) {
    const priced = s.packages.filter((p) => p.price_min != null);
    return priced.length ? `Tarif ${tag}: ${priced.map((p) => `${p.name} ${rupiah(p.price_min!)}${p.unit ? "/" + p.unit : ""}`).join("; ")}.` : `Tarif ${tag} belum disebut, bisa ditanyakan lewat chat.`;
  }
  return null;
}

export function ruleAnswer(question: string, sources: Source[]): string {
  if (!sources.length) return "Belum ada jasa yang cocok di daftar ini. Coba ubah filter, atau posting kebutuhanmu supaya penyedia sekitar yang datang.";
  // FAQ dulu (jawaban penyedia sendiri), lalu isian terstruktur bila konteksnya satu layanan
  for (const s of sources) {
    const a = faqMatch(question, s);
    if (a) return `**${s.title}** [${s.n}]: ${a}`;
  }
  if (sources.length === 1) {
    const a = fieldAnswer(question, sources[0]);
    if (a) return a;
  }
  const q = question.toLowerCase();
  const wantsCheap = /murah|hemat|budget|termurah/.test(q);
  const wantsFast = /cepat|express|kilat|segera|buru|besok|hari ini|sekarang/.test(q);
  const wantsPickup = /antar|jemput|ke kos|datang/.test(q);
  const wantsTrust = /percaya|aman|bagus|terbaik|rekomendasi|recommend|cocok/.test(q);
  const dayMatch = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"].findIndex((d) => q.includes(d));
  let pool = [...sources];
  if (wantsPickup) pool = pool.filter((s) => s.pickup_delivery !== false);
  if (dayMatch >= 0) pool = pool.filter((s) => !s.schedule || s.schedule.some((x) => x.dow === (dayMatch === 0 ? 0 : dayMatch)));
  if (!pool.length) pool = [...sources];
  const lines: string[] = [];
  const cheapest = [...pool].filter((s) => s.price_from != null).sort((a, b) => a.price_from! - b.price_from!)[0];
  const fastest = [...pool].filter((s) => s.reply_median_min != null).sort((a, b) => a.reply_median_min! - b.reply_median_min!)[0];
  const trusted = [...pool].sort((a, b) => b.completed_jobs - a.completed_jobs)[0];
  const intro =
    dayMatch >= 0
      ? `Untuk hari ${DAYS[dayMatch]}, ini yang jadwalnya cocok atau tidak menyebut jadwal:`
      : wantsPickup
        ? "Dari daftar ini, yang bisa antar-jemput atau datang ke lokasi:"
        : "Ringkasnya dari daftar ini:";
  lines.push(intro);
  const used = new Set<number>();
  const add = (s: Source | undefined, why: string) => {
    if (!s || used.has(s.n)) return;
    used.add(s.n);
    lines.push(`- **${s.title}** [${s.n}]: ${why}`);
  };
  const order: [Source | undefined, string][] = [];
  if (wantsCheap) order.push([cheapest, cheapest ? `paling murah, mulai ${price(cheapest)}` : ""]);
  if (wantsFast) order.push([fastest, fastest ? `balasnya paling cepat, median ${fastest.reply_median_min} menit` : ""]);
  if (wantsTrust) order.push([trusted, trusted ? `rekam jejak terbanyak, ${trusted.completed_jobs} pekerjaan selesai${trusted.recommend_pct != null ? `, ${trusted.recommend_pct}% merekomendasikan` : ""}` : ""]);
  order.push([cheapest, cheapest ? `tarif mulai ${price(cheapest)}` : ""]);
  order.push([trusted, trusted ? `${trusted.completed_jobs} pekerjaan selesai` : ""]);
  order.push([fastest, fastest ? `median balas ${fastest.reply_median_min} menit` : ""]);
  for (const [s, why] of order) if (used.size < 3) add(s, why);
  const unknown = pool.find((s) => s.price_from == null);
  if (unknown && used.size < 4) lines.push(`- **${unknown.title}** [${unknown.n}]: tarif tidak disebut, bisa ditanyakan lewat chat.`);
  const first = [...used][0];
  if (wantsPickup) {
    const s = pool.find((x) => x.n === first);
    if (s && s.pickup_delivery == null) lines.push(`Antar-jemput untuk [${s.n}] tidak disebut, tanyakan lewat chat.`);
  }
  lines.push("Ketersediaan slot tetap perlu dikonfirmasi langsung lewat chat ya.");
  return lines.join("\n");
}

export function amounts(text: string) {
  const out: number[] = [];
  for (const m of text.matchAll(/rp\.?\s*(\d[\d.]*)/gi)) out.push(Number(m[1].replace(/\./g, "")));
  for (const m of text.matchAll(/(?<![\d.])(\d+(?:,\d+)?)\s*(rb|ribu|k)(?![a-z])/gi)) out.push(Math.round(parseFloat(m[1].replace(",", ".")) * 1000));
  return out;
}

export function guard(text: string, sources: Source[]): { text: string; flagged: boolean } {
  let flagged = false;
  const fixed = text
    .split("\n")
    .map((line) =>
      line
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => {
          const nums = amounts(sentence);
          if (!nums.length) return sentence;
          const cited = [...sentence.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
          // Pool angka sah: tarif paket, biaya tambahan, dan angka di FAQ/syarat/minimal pesanan
          const pool = (cited.length ? sources.filter((s) => cited.includes(s.n)) : sources).flatMap((s) => knowledgeNumbers(s, amounts));
          if (nums.every((n) => pool.includes(n))) return sentence;
          flagged = true;
          const ref = cited.length ? ` [${cited[0]}]` : "";
          return `Tarif untuk itu tidak disebut di data${ref}, tanyakan langsung lewat chat.`;
        })
        .join(" "),
    )
    .join("\n");
  return { text: fixed, flagged };
}

export function compareSummary(sources: Source[]): string {
  if (sources.length < 2) return "";
  const cheapest = [...sources].filter((s) => s.price_from != null).sort((a, b) => a.price_from! - b.price_from!)[0];
  const fastest = [...sources].filter((s) => s.reply_median_min != null).sort((a, b) => a.reply_median_min! - b.reply_median_min!)[0];
  const trusted = [...sources].sort((a, b) => b.completed_jobs - a.completed_jobs)[0];
  const pickup = sources.find((s) => s.pickup_delivery === true);
  const parts: string[] = [];
  if (cheapest) parts.push(`Pilih [${cheapest.n}] kalau mau paling hemat (mulai ${price(cheapest)}).`);
  if (fastest && fastest.n !== cheapest?.n) parts.push(`[${fastest.n}] paling cepat membalas (median ${fastest.reply_median_min} menit).`);
  if (trusted && trusted.n !== cheapest?.n && trusted.n !== fastest?.n) parts.push(`[${trusted.n}] punya rekam jejak terbanyak (${trusted.completed_jobs} pekerjaan selesai).`);
  if (pickup && !parts.some((p) => p.includes(`[${pickup.n}]`))) parts.push(`[${pickup.n}] bisa antar-jemput.`);
  const unknown = sources.filter((s) => s.price_from == null);
  if (unknown.length) parts.push(`Tarif ${unknown.map((s) => `[${s.n}]`).join(" ")} tidak disebut, tanyakan lewat chat.`);
  return parts.join(" ");
}
