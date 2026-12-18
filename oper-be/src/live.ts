// Percakapan "live": disimpan di server (Firestore) dan disinkronkan ke peminta dan penyedia.
// Dipakai bersama oleh klien (store) dan server (API /api/live), jadi tanpa import dari React atau Firestore.

import type { NeedCard } from "./agent/parse";
import type { Conversation, Job, Msg, Payment, Quote, Role } from "./chat";
import { PROVIDERS } from "./seed";

/**
 * Penyedia yang dijalankan orang sungguhan: akun demo Pak Asep + semua penyedia yang mendaftar sendiri.
 * Percakapan ke penyedia ini disinkronkan lewat server, tidak disimulasikan. Penyedia seed lain tetap disimulasikan.
 */
export const LIVE_PROVIDERS = ["p-asep"];
const SEED_IDS = new Set(PROVIDERS.map((p) => p.id));
export const isLiveProvider = (id: string | null | undefined) => !!id && id !== "me" && (LIVE_PROVIDERS.includes(id) || !SEED_IDS.has(id));

type By = Role | "system";
export type LMsg = { id: string; by: By; kind: Msg["kind"]; text?: string; card?: NeedCard; quoteId?: string; at: number };
export type LQuote = Omit<Quote, "from"> & { by: Role };
export type LiveConv = {
  id: string;
  serviceId: string | null;
  needId: string | null;
  requesterId: string;
  requesterName: string;
  providerId: string;
  providerName: string;
  messages: LMsg[];
  quotes: LQuote[];
  job: Job | null;
  feedback: Conversation["feedback"];
  orderReq?: OrderReq | null;
  updatedAt?: number;
};
export type OrderReq = NonNullable<Conversation["orderReq"]>;

/** Salinan lokal penyedia memakai akhiran supaya tidak bentrok dengan salinan peminta di perangkat yang sama. */
export const localId = (serverId: string, role: Role) => (role === "provider" ? `${serverId}~p` : serverId);
export const serverIdOf = (local: string) => local.replace(/~p$/, "");

const other = (r: Role): Role => (r === "requester" ? "provider" : "requester");
const byOf = (from: Msg["from"], me: Role): By => (from === "system" ? "system" : from === "me" ? me : other(me));
const fromOf = (by: By, me: Role): Msg["from"] => (by === "system" ? "system" : by === me ? "me" : "them");

/** Bentuk bersama dari salinan lokal. Urutan kunci tetap supaya bisa dibandingkan lewat JSON. */
export function toLive(c: Conversation): LiveConv {
  const me = c.myRole;
  const L = c.live!;
  return {
    id: serverIdOf(c.id),
    serviceId: c.serviceId,
    needId: c.needId,
    requesterId: L.requesterId,
    requesterName: L.requesterName,
    providerId: L.providerId,
    providerName: L.providerName,
    messages: c.messages.map((m) => clean({ id: m.id, by: byOf(m.from, me), kind: m.kind, text: m.text, card: m.card, quoteId: m.quoteId, at: m.at })),
    quotes: c.quotes.map((q) => clean({ id: q.id, price: q.price, unit: q.unit, when: q.when, note: q.note, status: q.status, by: q.from === "me" ? me : other(me), at: q.at })),
    job: c.job ? clean(c.job) : null,
    feedback: c.feedback ?? null,
    orderReq: c.orderReq ?? null,
  };
}

/** Salinan lokal untuk satu peran dari bentuk bersama. */
export function fromLive(l: LiveConv, me: Role, prev?: Conversation): Conversation {
  const messages: Msg[] = l.messages.map((m) => clean({ id: m.id, from: fromOf(m.by, me), kind: m.kind, text: m.text, card: m.card, quoteId: m.quoteId, at: m.at }));
  const quotes: Quote[] = l.quotes.map((q) => clean({ id: q.id, price: q.price, unit: q.unit, when: q.when, note: q.note, status: q.status, from: q.by === me ? ("me" as const) : ("them" as const), at: q.at }));
  const known = new Set(prev?.messages.map((m) => m.id));
  const fresh = prev ? messages.filter((m) => m.from === "them" && !known.has(m.id)).length : messages.filter((m) => m.from === "them").length;
  return {
    id: localId(l.id, me),
    serviceId: l.serviceId,
    needId: l.needId,
    myRole: me,
    otherName: me === "requester" ? l.providerName : l.requesterName,
    otherProviderId: me === "requester" ? l.providerId : null,
    messages,
    quotes,
    job: l.job ?? null,
    feedback: l.feedback ?? null,
    orderReq: l.orderReq ?? null,
    unread: (prev?.unread ?? 0) + fresh,
    lastAt: messages.length ? messages[messages.length - 1].at : (prev?.lastAt ?? Date.now()),
    live: { requesterId: l.requesterId, requesterName: l.requesterName, providerId: l.providerId, providerName: l.providerName },
  };
}

/** Buang kunci bernilai undefined supaya JSON stabil dan Firestore mau menyimpannya. */
function clean<T extends object>(o: T): T {
  const out = {} as T;
  for (const k of Object.keys(o) as (keyof T)[]) if (o[k] !== undefined) out[k] = o[k];
  return out;
}


/** JSON dengan kunci terurut, supaya dokumen dari Firestore dan salinan lokal bisa dibandingkan. */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object")
    return `{${Object.keys(v as object)
      .filter((k) => k !== "updatedAt" && (v as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`)
      .join(",")}}`;
  return JSON.stringify(v ?? null);
}

// ---- Aturan gabung di server ----

const JOB_RANK: Record<Job["status"], number> = { agreed: 1, in_progress: 2, done: 3, cancelled: 3 };
const PAY_RANK: Record<Payment["status"], number> = { marked_paid: 1, held: 1, received: 2, released: 2, refunded: 2 };

export type MergeResult = { conv: LiveConv; rejected: string[] };

/**
 * Gabungkan kiriman klien ke versi server. Dijalankan di dalam transaksi Firestore, jadi:
 * - pesan: gabungan berdasarkan id
 * - penawaran: status final tidak bisa diubah lagi; "diterima" hanya kalau masih "dikirim" dan belum ada yang diterima
 * - pekerjaan: status hanya maju (batal hanya dari Disepakati); pekerjaan baru hanya dari penawaran yang sah diterima
 */
export function mergeLive(server: LiveConv | null, incoming: LiveConv): MergeResult {
  if (!server) return { conv: incoming, rejected: [] };
  const rejected: string[] = [];

  const msgs = new Map(server.messages.map((m) => [m.id, m]));
  for (const m of incoming.messages) if (!msgs.has(m.id)) msgs.set(m.id, m);

  const quotes = new Map(server.quotes.map((q) => [q.id, q]));
  let accepted = server.quotes.some((q) => q.status === "accepted");
  for (const q of incoming.quotes) {
    const cur = quotes.get(q.id);
    if (!cur) {
      quotes.set(q.id, q);
      continue;
    }
    if (cur.status !== "sent" || q.status === "sent") continue;
    if (q.status === "accepted" && accepted) {
      rejected.push(q.id);
      continue;
    }
    if (q.status === "accepted") accepted = true;
    quotes.set(q.id, { ...cur, status: q.status });
  }

  // Pesanan "Pesan sekarang": keputusan penyedia (terima/tolak) final.
  let orderReq = server.orderReq ?? incoming.orderReq ?? null;
  if (server.orderReq?.status === "waiting" && incoming.orderReq && incoming.orderReq.status !== "waiting") orderReq = incoming.orderReq;

  let job = server.job;
  // Kiriman yang penerimaannya ditolak tidak boleh menyentuh pekerjaan.
  const inJob = rejected.length ? null : incoming.job;
  if (inJob) {
    if (!job) {
      // Pekerjaan baru sah kalau ada penawaran yang diterima, atau pesanan yang diterima penyedia.
      const ok = accepted || orderReq?.status === "accepted";
      if (ok) job = inJob;
    } else {
      const forward = inJob.status === "cancelled" ? job.status === "agreed" : JOB_RANK[inJob.status] >= JOB_RANK[job.status] && job.status !== "cancelled";
      const status = forward ? inJob.status : job.status;
      let pay = job.pay;
      if (inJob.pay && (!pay || PAY_RANK[inJob.pay.status] > PAY_RANK[pay.status])) pay = inJob.pay;
      // Kiriman yang tertinggal (status lebih lama) hanya boleh menambah info pembayaran/laporan.
      job = forward ? clean({ ...job, ...inJob, status, pay }) : clean({ ...job, pay, reportedAt: job.reportedAt ?? inJob.reportedAt });
    }
  }

  const messages = [...msgs.values()].sort((a, b) => a.at - b.at);
  return {
    conv: { ...server, messages, quotes: [...quotes.values()].sort((a, b) => a.at - b.at), job, feedback: incoming.feedback ?? server.feedback ?? null, orderReq },
    rejected,
  };
}

/** Batas ukuran sederhana supaya API publik tidak bisa diisi sembarangan. */
export function validLive(x: unknown): x is LiveConv {
  if (!x || typeof x !== "object") return false;
  const l = x as LiveConv;
  const s = (v: unknown, max = 120) => typeof v === "string" && v.length > 0 && v.length <= max;
  if (!s(l.id, 40) || !s(l.requesterId) || !s(l.requesterName) || !isLiveProvider(l.providerId) || !s(l.providerName)) return false;
  if (!Array.isArray(l.messages) || l.messages.length > 400 || !Array.isArray(l.quotes) || l.quotes.length > 60) return false;
  if (l.messages.some((m) => !m || !s(m.id, 40) || typeof m.at !== "number" || (m.text != null && (typeof m.text !== "string" || m.text.length > 2000)))) return false;
  return JSON.stringify(l).length < 400_000;
}
