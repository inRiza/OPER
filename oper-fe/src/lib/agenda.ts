import { catLabel } from "@oper/be/domain";
import type { Service } from "@oper/be/seed";
import type { Conversation, Plan, Review } from "./store";

const DAY = 86400000;
const DAYS = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
export const DAY_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export const startOfDay = (t: number) => {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};
export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export const fromKey = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d).getTime();
};
export const hm = (t: number) => {
  const d = new Date(t);
  return `${String(d.getHours()).padStart(2, "0")}.${String(d.getMinutes()).padStart(2, "0")}`;
};
export const weekFrom = (t: number) => Array.from({ length: 7 }, (_, i) => startOfDay(t) + i * DAY);

/** Mengubah teks waktu bebas ("Sabtu 08.30", "besok pagi", "hari ini 16.00") menjadi waktu, relatif ke `base`. */
export function parseWhen(text: string | null | undefined, base: number): number | null {
  if (!text) return null;
  const t = text.toLowerCase();
  let day: number | null = null;
  if (/hari ini|sekarang|nanti|sore ini|malam ini|siang ini/.test(t)) day = startOfDay(base);
  else if (/\blusa\b/.test(t)) day = startOfDay(base) + 2 * DAY;
  else if (/\bbesok\b/.test(t)) day = startOfDay(base) + DAY;
  else {
    const i = DAYS.findIndex((d) => t.includes(d) || (d === "jumat" && t.includes("jum'at")));
    if (i >= 0) {
      const b = new Date(base).getDay();
      day = startOfDay(base) + ((i - b + 7) % 7) * DAY;
    }
  }
  const m = t.match(/(\d{1,2})[.:](\d{2})/) ?? t.match(/jam\s*(\d{1,2})/);
  let mins: number | null = m ? Number(m[1]) * 60 + (m[2] ? Number(m[2]) : 0) : null;
  if (mins == null) mins = /pagi/.test(t) ? 9 * 60 : /siang/.test(t) ? 12 * 60 : /sore/.test(t) ? 16 * 60 : /malam/.test(t) ? 19 * 60 : null;
  if (day == null && mins == null) return null;
  return (day ?? startOfDay(base)) + (mins ?? 9 * 60) * 60000;
}

export type Ev = {
  id: string;
  at: number;
  title: string;
  sub: string;
  kind: "job" | "plan" | "sim";
  href?: string;
  status?: string;
  price?: number | null;
  plan?: Plan;
};

const JOB_LABEL: Record<string, string> = { agreed: "Disepakati", in_progress: "Dikerjakan", done: "Selesai", cancelled: "Batal" };

export const acceptedQuote = (c: Conversation) => [...c.quotes].reverse().find((q) => q.status === "accepted") ?? null;

export function convTitle(c: Conversation, services: Service[]) {
  const card = c.messages.find((m) => m.kind === "need_card")?.card;
  if (card?.text) return card.text.length > 60 ? card.text.slice(0, 58) + "…" : card.text;
  const s = c.serviceId ? services.find((x) => x.id === c.serviceId) : null;
  return s?.title ?? "Pekerjaan";
}

export function jobEvents(convs: Conversation[], services: Service[]): Ev[] {
  return convs
    .filter((c) => c.job && c.job.status !== "cancelled")
    .map((c) => {
      const q = acceptedQuote(c);
      const at = parseWhen(q?.when, c.job!.agreedAt) ?? c.job!.agreedAt;
      const status = c.job!.confirmedAt ? "Dikonfirmasi" : JOB_LABEL[c.job!.status];
      return { id: c.id, at, title: convTitle(c, services), sub: `${c.otherName}${q?.when ? `, ${q.when}` : ""}`, kind: "job" as const, href: `/chat/${c.id}`, status, price: q?.price ?? null };
    });
}

/** Rencana muncul di tanggalnya, dan setiap minggu sesudahnya bila berulang. */
export function planEvents(plans: Plan[], days: number[]): Ev[] {
  const out: Ev[] = [];
  for (const p of plans) {
    const start = fromKey(p.date);
    for (const d of days) {
      const hit = d === start || (p.weekly && d > start && Math.round((d - start) / DAY) % 7 === 0);
      if (!hit) continue;
      const [h, m] = (p.time ?? "09:00").split(":").map(Number);
      out.push({ id: `${p.id}-${d}`, at: d + (h * 60 + m) * 60000, title: p.title, sub: [p.category ? catLabel(p.category) : null, p.weekly ? "tiap minggu" : null].filter(Boolean).join(", "), kind: "plan", price: p.budget, plan: p });
    }
  }
  return out;
}

/** 🧪 Contoh pesanan masuk untuk penyedia demo, supaya jadwal tidak kosong saat pertama dibuka. */
export function simBookings(now: number, providerId: string | null): Ev[] {
  if (!providerId) return [];
  const d0 = startOfDay(now);
  const rows: [number, number, string, string, number][] = [
    [0, 13 * 60, "Angkut kasur dan meja belajar", "Fikri, Sekeloa ke Cisitu", 80000],
    [1, 8 * 60, "Pindahan kos 1 kamar", "Nadia, Dago ke Tubagus", 150000],
    [2, 16 * 60, "Antar lemari 2 pintu", "Bagas, Cisitu", 90000],
    [4, 9 * 60 + 30, "Angkut kardus buku 12 dus", "Tiara, Ganesha ke Sekeloa", 70000],
  ];
  return rows.map(([d, m, title, sub, price], i) => ({ id: `sim-${i}`, at: d0 + d * DAY + m * 60000, title, sub, kind: "sim" as const, status: "🧪 contoh", price }));
}

export type Task = { id: string; text: string; sub: string; href: string; tone: "act" | "wait" };

export function providerTasks(convs: Conversation[], services: Service[]): Task[] {
  const out: Task[] = [];
  for (const c of convs) {
    const title = convTitle(c, services);
    const j = c.job;
    const sent = c.quotes.find((q) => q.status === "sent");
    if (!j) {
      if (sent) out.push({ id: c.id, text: `Menunggu jawaban ${c.otherName}`, sub: `Penawaran untuk "${title}"`, href: `/chat/${c.id}`, tone: "wait" });
      else out.push({ id: c.id, text: `Kirim penawaran ke ${c.otherName}`, sub: title, href: `/chat/${c.id}`, tone: "act" });
      continue;
    }
    if (j.status === "cancelled" || j.confirmedAt) continue;
    if (j.status === "agreed" && j.pay?.status === "marked_paid") out.push({ id: c.id, text: `Konfirmasi uang diterima dari ${c.otherName}`, sub: title, href: `/chat/${c.id}`, tone: "act" });
    else if (j.status === "agreed") out.push({ id: c.id, text: `Mulai kerjakan untuk ${c.otherName}`, sub: title, href: `/chat/${c.id}`, tone: "act" });
    else if (j.status === "in_progress") out.push({ id: c.id, text: `Tandai selesai: ${title}`, sub: `Untuk ${c.otherName}`, href: `/chat/${c.id}`, tone: "act" });
    else if (j.status === "done") out.push({ id: c.id, text: `Menunggu konfirmasi ${c.otherName}`, sub: title, href: `/chat/${c.id}`, tone: "wait" });
  }
  return out.sort((a, b) => (a.tone === b.tone ? 0 : a.tone === "act" ? -1 : 1));
}

export type LogRow = { id: string; at: number; text: string; kind: "msg" | "quote" | "job" | "pay" | "review" };

export function activityLog(convs: Conversation[], services: Service[], reviews: Review[]): LogRow[] {
  const out: LogRow[] = [];
  for (const c of convs) {
    const title = convTitle(c, services);
    const firstIn = c.messages.find((m) => m.from === "them");
    if (firstIn) out.push({ id: `${c.id}-in`, at: firstIn.at, text: `${c.otherName} menghubungi soal "${title}"`, kind: "msg" });
    for (const q of c.quotes) if (q.from === "me") out.push({ id: q.id, at: q.at, text: `Kamu mengirim penawaran ${q.price ? `Rp${q.price.toLocaleString("id-ID")}` : ""} ke ${c.otherName}`, kind: "quote" });
    const j = c.job;
    if (!j) continue;
    out.push({ id: `${c.id}-ag`, at: j.agreedAt, text: `${c.otherName} menerima penawaranmu`, kind: "job" });
    if (j.pay) out.push({ id: `${c.id}-pay`, at: j.pay.at, text: j.pay.method === "oper" ? `Dana ${c.otherName} ditahan Oper (sandbox)` : `${c.otherName} menandai sudah bayar langsung`, kind: "pay" });
    if (j.startedAt) out.push({ id: `${c.id}-st`, at: j.startedAt, text: `Mulai mengerjakan "${title}"`, kind: "job" });
    if (j.doneAt) out.push({ id: `${c.id}-dn`, at: j.doneAt, text: `Menandai selesai "${title}"`, kind: "job" });
    if (j.confirmedAt) out.push({ id: `${c.id}-cf`, at: j.confirmedAt, text: `${c.otherName} mengonfirmasi selesai${j.review ? ` dan memberi ★${j.review.stars}` : ""}`, kind: "review" });
  }
  for (const r of reviews) if (!out.some((x) => x.kind === "review" && Math.abs(x.at - r.at) < 2000)) out.push({ id: r.id, at: r.at, text: `${r.by} memberi ulasan ★${r.stars}`, kind: "review" });
  return out.sort((a, b) => b.at - a.at).slice(0, 40);
}

export const TEMPLATES: Omit<Plan, "id" | "done" | "at" | "date">[] = [
  { title: "Laundry mingguan", category: "laundry", time: "08:00", budget: 35000, note: "±5 kg, antar-jemput", weekly: true },
  { title: "Pindahan kos akhir bulan", category: "angkut", time: "08:00", budget: 150000, note: "Kasur, lemari, 10 kardus", weekly: false },
  { title: "Servis laptop sebelum UAS", category: "servis", time: "10:00", budget: 100000, note: "Ganti pasta, bersihkan kipas", weekly: false },
  { title: "Bersih kamar akhir semester", category: "bersih", time: "09:00", budget: 75000, note: null, weekly: false },
  { title: "Les kalkulus", category: "les", time: "19:00", budget: 50000, note: "Persiapan UTS", weekly: true },
];
