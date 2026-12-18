// Tipe percakapan, penawaran, dan pekerjaan. Dipakai bersama klien (store) dan server (sinkron live).
import type { NeedCard } from "./agent/parse";

export type Role = "requester" | "provider";
export type QuoteStatus = "sent" | "accepted" | "declined" | "superseded" | "withdrawn";
export type JobStatus = "agreed" | "in_progress" | "done" | "cancelled";

export type Quote = { id: string; price: number | null; unit: string | null; when: string | null; note: string | null; status: QuoteStatus; from: "me" | "them"; at: number };
export type Msg = { id: string; from: "me" | "them" | "system"; kind: "text" | "need_card" | "quote" | "system"; text?: string; card?: NeedCard; quoteId?: string; at: number };
export type PayMethod = "direct" | "oper";
export type PayStatus = "marked_paid" | "received" | "held" | "released" | "refunded";
export type Payment = { method: PayMethod; status: PayStatus; amount: number | null; at: number };
export type Review = { id: string; providerId: string; by: string; stars: number; tags: string[]; comment: string; at: number; category?: string };
export type Job = { status: JobStatus; agreedAt: number; startedAt?: number; doneAt?: number; cancelledAt?: number; confirmedAt?: number; reportedAt?: number; pay?: Payment; review?: Review };

export type Conversation = {
  id: string;
  serviceId: string | null;
  needId: string | null;
  myRole: Role;
  otherName: string;
  otherProviderId: string | null;
  messages: Msg[];
  quotes: Quote[];
  job: Job | null;
  feedback: { fulfilled: boolean; recommend: boolean } | null;
  unread: number;
  lastAt: number;
  /** Ada kalau percakapan ini disimpan di server dan dibagi dengan akun lawan bicara. */
  live?: { requesterId: string; requesterName: string; providerId: string; providerName: string };
  /** Pesanan lewat "Pesan sekarang" ke penyedia live, menunggu keputusan penyedia. */
  orderReq?: { price: number | null; unit: string | null; at: number; status: "waiting" | "accepted" | "declined" } | null;
};
