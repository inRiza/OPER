"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { withNeighbors, type AreaCode } from "@oper/be/domain";
import { PROVIDERS, SERVICES, provider, seedNeeds, type Need, type Service } from "@oper/be/seed";
import type { NeedCard } from "@oper/agent/parse";
import { DEFAULT_MODEL, type ModelId } from "@oper/agent/models";
import { simAnswer } from "./sim";
import { ACCEPT_AFTER, DEPART_AFTER, DUR, comesToUser, type Order } from "./orders";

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
};

export type User = { name: string; email: string; role: Role; demo: boolean };
/** Rencana peminta: kebutuhan yang dijadwalkan sebelum mencari penyedia. */
/** Foto hasil kerja yang diunggah penyedia sendiri (disimpan di perangkat untuk prototipe). */
export type WorkShot = { id: string; providerId: string; serviceId: string | null; convId: string | null; caption: string; img: string; at: number };
/** Pengaturan halaman penyedia: bio, jam balas, foto contoh yang disembunyikan, foto yang disematkan. */
export type ProfileEdit = { bio?: string; replyMin?: number | null; hideSamples?: boolean; pinned?: string[] };
export type ServicePatch = Partial<Pick<Service, "title" | "description" | "areas" | "packages" | "pickup" | "terms">> & { paused?: boolean; removed?: boolean; fullOn?: string };

export type Plan = { id: string; title: string; category: string | null; date: string; time: string | null; budget: number | null; note: string | null; weekly: boolean; done: boolean; at: number };

type State = {
  user: User | null;
  area: AreaCode;
  role: Role;
  model: ModelId;
  theme: "light" | "dark";
  navCollapsed: boolean;
  myServices: Service[];
  needs: Need[];
  convs: Conversation[];
  prefs: string[];
  orders: Order[];
  offeredNeeds: string[];
  reviews: Review[];
  plans: Plan[];
  svcPatch: Record<string, ServicePatch>;
  shots: WorkShot[];
  profiles: Record<string, ProfileEdit>;
  replies: Record<string, string>;
};

const PERSONA: Record<Role, { name: string; providerId: string | null; area: AreaCode }> = {
  requester: { name: "Sari", providerId: null, area: "sekeloa" },
  provider: { name: "Pak Asep", providerId: "p-asep", area: "sekeloa" },
};

const KEY = "oper:v1";
const uid = () => Math.random().toString(36).slice(2, 10);

/** Tanggal lokal YYYY-MM-DD. */
export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function initial(): State {
  return { user: null, area: "sekeloa", role: "requester", model: DEFAULT_MODEL, theme: "light", navCollapsed: false, myServices: [], needs: seedNeeds(Date.now()), convs: [], prefs: [], orders: [], offeredNeeds: [], reviews: [], plans: [], svcPatch: {}, shots: [], profiles: {}, replies: {} };
}

type Ctx = ReturnType<typeof useOperState>;
const StoreCtx = createContext<Ctx | null>(null);

function useOperState() {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ id: string; text: string } | null>(null);
  const viewing = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<State>;
        setS((cur) => ({ ...cur, ...saved }));
      }
    } catch {}
    setReady(true);
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [s, ready]);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const toast = useCallback((text: string) => setToastMsg({ id: uid(), text }), []);
  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const persona = { ...PERSONA[s.role], name: s.user && !s.user.demo ? s.user.name : PERSONA[s.role].name };
  const svcPatch = useMemo(() => s.svcPatch ?? {}, [s.svcPatch]);
  // Semua jasa yang masih ada (termasuk yang dijeda) dengan suntingan penyedia diterapkan.
  const allServices = useMemo(
    () =>
      [...s.myServices, ...SERVICES]
        .filter((x) => !svcPatch[x.id]?.removed)
        .map((x) => {
          const p = svcPatch[x.id];
          if (!p) return x;
          const { paused: _p, removed: _r, fullOn: _f, ...edit } = p;
          void _p;
          void _r;
          void _f;
          return { ...x, ...edit };
        }),
    [s.myServices, svcPatch],
  );
  const isPaused = useCallback((id: string) => !!svcPatch[id]?.paused, [svcPatch]);
  // Kuota harian (PRD FE-10): penyedia menandai "penuh hari ini"; besok otomatis buka lagi.
  const isFull = useCallback((id: string) => svcPatch[id]?.fullOn === todayKey(), [svcPatch]);
  // Jasa yang tampil di pencarian, beranda, dan Agen Cari: yang dijeda disembunyikan.
  const listedServices = useMemo(() => allServices.filter((x) => !svcPatch[x.id]?.paused), [allServices, svcPatch]);
  const myProviderId = persona.providerId ?? "me";
  const myProviderServices = useMemo(
    () => allServices.filter((x) => x.providerId === "me" || (persona.providerId && x.providerId === persona.providerId)),
    [allServices, persona.providerId],
  );

  const patchConv = useCallback((id: string, fn: (c: Conversation) => Conversation) => {
    setS((cur) => ({ ...cur, convs: cur.convs.map((c) => (c.id === id ? fn(c) : c)) }));
  }, []);

  const pushMsg = useCallback(
    (id: string, m: Omit<Msg, "id" | "at">) => {
      patchConv(id, (c) => ({
        ...c,
        messages: [...c.messages, { ...m, id: uid(), at: Date.now() }],
        lastAt: Date.now(),
        unread: m.from === "them" && viewing.current !== id ? c.unread + 1 : c.unread,
      }));
    },
    [patchConv],
  );

  const sendQuote = useCallback(
    (id: string, from: "me" | "them", q: Pick<Quote, "price" | "unit" | "when" | "note">) => {
      const qid = uid();
      patchConv(id, (c) => ({
        ...c,
        quotes: [...c.quotes.map((x) => (x.status === "sent" ? { ...x, status: "superseded" as const } : x)), { ...q, id: qid, status: "sent", from, at: Date.now() }],
        messages: [...c.messages, { id: uid(), from, kind: "quote", quoteId: qid, at: Date.now() }],
        lastAt: Date.now(),
        unread: from === "them" && viewing.current !== id ? c.unread + 1 : c.unread,
      }));
      return qid;
    },
    [patchConv],
  );

  const decideQuote = useCallback(
    (convId: string, quoteId: string, accept: boolean) => {
      let needId: string | null = null;
      setS((cur) => {
        const convs = cur.convs.map((c) => {
          if (c.id !== convId) return c;
          // Hanya penawaran yang masih "sent" bisa diputuskan (ditarik/diganti/sudah dijawab = tidak berlaku lagi).
          if (c.quotes.find((q) => q.id === quoteId)?.status !== "sent") return c;
          // Satu kebutuhan = satu pekerjaan: kalau sudah disepakati dengan penyedia lain, penawaran ini tidak bisa diterima.
          if (accept && c.needId && cur.needs.find((n) => n.id === c.needId)?.status === "answered") return c;
          needId = c.needId;
          const quotes = c.quotes.map((q) => (q.id === quoteId ? { ...q, status: accept ? ("accepted" as const) : ("declined" as const) } : q));
          const sys: Msg = { id: uid(), from: "system", kind: "system", text: accept ? "Penawaran diterima. Pekerjaan tercatat: Disepakati." : "Penawaran ditolak. Penyedia bisa mengirim penawaran baru.", at: Date.now() };
          const jam = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
          const reveal: Msg[] = accept ? [{ id: uid(), from: "system", kind: "system", text: `Kontak dibuka pukul ${jam} karena penawaran disepakati. Hanya kamu dan ${c.otherName} yang bisa melihatnya.`, at: Date.now() }] : [];
          return { ...c, quotes, job: accept ? { status: "agreed" as const, agreedAt: Date.now() } : c.job, messages: [...c.messages, sys, ...reveal], lastAt: Date.now() };
        });
        const needs = accept && needId ? cur.needs.map((n) => (n.id === needId ? { ...n, status: "answered" as const } : n)) : cur.needs;
        return { ...cur, convs, needs };
      });
    },
    [],
  );

  const moveJob = useCallback(
    (convId: string, to: JobStatus) => {
      const label = { agreed: "Disepakati", in_progress: "Dikerjakan", done: "Selesai", cancelled: "Dibatalkan" }[to];
      patchConv(convId, (c) => {
        if (!c.job) return c;
        const now = Date.now();
        const job: Job = { ...c.job, status: to, ...(to === "in_progress" ? { startedAt: now } : to === "done" ? { doneAt: now } : to === "cancelled" ? { cancelledAt: now } : {}) };
        return { ...c, job, messages: [...c.messages, { id: uid(), from: "system", kind: "system", text: `Status pekerjaan: ${label}.`, at: now }], lastAt: now };
      });
      const c = s.convs.find((x) => x.id === convId);
      if (c?.myRole === "provider" && to === "done") {
        later(2200, () => {
          const r: Review = { id: uid(), providerId: "me", by: c.otherName, stars: 5, tags: ["Tepat waktu", "Ramah"], comment: "Cepat dan rapi, makasih kak!", at: Date.now() };
          patchConv(convId, (x) => (x.job ? { ...x, job: { ...x.job, confirmedAt: Date.now(), review: r, pay: x.job.pay?.method === "oper" ? { ...x.job.pay, status: "released", at: Date.now() } : x.job.pay }, feedback: { fulfilled: true, recommend: true }, messages: [...x.messages, { id: uid(), from: "system", kind: "system", text: `🧪 ${c.otherName} mengonfirmasi selesai dan memberi ulasan ★5.`, at: Date.now() }], lastAt: Date.now() } : x));
          setS((cur) => ({ ...cur, reviews: [r, ...cur.reviews] }));
        });
      }
    },
    [patchConv, s.convs, later],
  );

  const simReply = useCallback(
    (convId: string, text: string, ms = 1400) => later(ms, () => pushMsg(convId, { from: "them", kind: "text", text })),
    [later, pushMsg],
  );

  /** Pertanyaan lanjutan (mis. "Tanyakan yang belum disebut") dengan balasan simulasi penyedia seed. */
  const askFollowup = useCallback(
    (convId: string, text: string, reply: string) => {
      pushMsg(convId, { from: "me", kind: "text", text });
      simReply(convId, reply, 1600);
    },
    [pushMsg, simReply],
  );

  const openServiceChat = useCallback(
    (serviceId: string) => {
      const existing = s.convs.find((c) => c.serviceId === serviceId && !c.needId && c.myRole === "requester");
      if (existing) return existing.id;
      const svc = allServices.find((x) => x.id === serviceId)!;
      const p = provider(svc.providerId);
      const id = uid();
      const conv: Conversation = { id, serviceId, needId: null, myRole: "requester", otherName: p.name, otherProviderId: p.id, messages: [{ id: uid(), from: "system", kind: "system", text: "Percakapan dimulai dari profil jasa. Kontak tidak perlu dibagikan.", at: Date.now() }], quotes: [], job: null, feedback: null, unread: 0, lastAt: Date.now() };
      setS((cur) => ({ ...cur, convs: [conv, ...cur.convs] }));
      return id;
    },
    [s.convs, allServices],
  );

  const sendText = useCallback(
    (convId: string, text: string) => {
      pushMsg(convId, { from: "me", kind: "text", text });
      const c = s.convs.find((x) => x.id === convId);
      if (!c) return;
      const mine = c.messages.filter((m) => m.from === "me").length;
      if (c.myRole === "requester") {
        simReply(convId, mine === 0 ? "Halo kak, bisa. Boleh dikirim detail kebutuhannya (kapan & di mana)? Bisa pakai tombol kartu kebutuhan ya." : "Siap kak, saya cek dulu ya.");
      } else {
        simReply(convId, "Oke kak, ditunggu penawarannya ya.");
      }
    },
    [pushMsg, s.convs, simReply],
  );

  const sendNeedCard = useCallback(
    (convId: string, card: NeedCard) => {
      pushMsg(convId, { from: "me", kind: "need_card", card });
      const c = s.convs.find((x) => x.id === convId);
      if (!c || c.myRole !== "requester") return;
      const svc = allServices.find((x) => x.id === c.serviceId);
      const pkg = svc?.packages.find((p) => p.priceMin != null);
      const price = card.budget ?? (pkg?.priceMin ? pkg.priceMin * (pkg.unit === "kg" ? 3 : 1) : null);
      later(1200, () => pushMsg(convId, { from: "them", kind: "text", text: "Bisa kak, ini penawaran saya." }));
      later(2600, () => sendQuote(convId, "them", { price, unit: pkg?.unit === "kg" ? "3 kg" : (pkg?.unit ?? null), when: card.neededText ?? "Sesuai jadwal kakak", note: svc?.terms ?? null }));
    },
    [pushMsg, s.convs, allServices, later, sendQuote],
  );

  const acceptQuote = useCallback(
    (convId: string, quoteId: string, accept: boolean) => {
      decideQuote(convId, quoteId, accept);
      const c = s.convs.find((x) => x.id === convId);
      if (c?.needId && accept) {
        setS((cur) => ({ ...cur, convs: cur.convs.map((x) => (x.needId === c.needId && x.id !== convId ? { ...x, messages: [...x.messages, { id: uid(), from: "system", kind: "system", text: "Peminta sudah memilih penyedia lain. Terima kasih sudah menawarkan.", at: Date.now() }] } : x)) }));
      }
      if (accept) simReply(convId, "Terima kasih kak, sampai ketemu sesuai jadwal ya 🙏", 1200);
    },
    [decideQuote, s.convs, simReply],
  );

  const myQuote = useCallback(
    (convId: string, q: Pick<Quote, "price" | "unit" | "when" | "note">) => {
      const qid = sendQuote(convId, "me", q);
      const c = s.convs.find((x) => x.id === convId);
      if (c?.myRole === "provider") later(2400, () => {
        decideQuote(convId, qid, true);
        later(600, () => pushMsg(convId, { from: "them", kind: "text", text: "Saya terima ya kak, makasih!" }));
        later(2600, () => patchConv(convId, (x) => (x.job && !x.job.pay ? { ...x, job: { ...x.job, pay: { method: "direct", status: "marked_paid", amount: q.price, at: Date.now() } }, messages: [...x.messages, { id: uid(), from: "system", kind: "system", text: "🧪 Peminta menandai sudah bayar langsung. Cek dulu, lalu konfirmasi uang diterima.", at: Date.now() }], lastAt: Date.now() } : x)));
      });
    },
    [sendQuote, s.convs, later, decideQuote, pushMsg, patchConv],
  );
  const agentAsk = useCallback(
    (serviceIds: string[], text: string) => {
      const now = Date.now();
      const plan = serviceIds.map((sid) => {
        const existing = s.convs.find((c) => c.serviceId === sid && !c.needId && c.myRole === "requester");
        return { serviceId: sid, convId: existing?.id ?? uid(), isNew: !existing };
      });
      setS((cur) => {
        let convs = [...cur.convs];
        for (const { serviceId, convId, isNew } of plan) {
          const svc = allServices.find((x) => x.id === serviceId);
          if (!svc) continue;
          const p = provider(svc.providerId);
          const msgs: Msg[] = [
            { id: uid(), from: "system", kind: "system", text: "Ditanyakan oleh Agen Cari atas permintaanmu.", at: now },
            { id: uid(), from: "me", kind: "text", text, at: now },
          ];
          if (isNew) {
            convs = [{ id: convId, serviceId, needId: null, myRole: "requester", otherName: p.name, otherProviderId: p.id, messages: msgs, quotes: [], job: null, feedback: null, unread: 0, lastAt: now }, ...convs];
          } else {
            convs = convs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, ...msgs], lastAt: now } : c));
          }
        }
        return { ...cur, convs };
      });
      plan.forEach(({ serviceId, convId }, i) => {
        const svc = allServices.find((x) => x.id === serviceId);
        if (!svc) return;
        const a = simAnswer(svc, i, text);
        later(a.delay, () => pushMsg(convId, { from: "them", kind: "text", text: a.text }));
        later(a.delay + 900, () => sendQuote(convId, "them", a.quote));
      });
      return { at: now, items: plan.map(({ serviceId, convId }) => ({ serviceId, convId })) };
    },
    [s.convs, allServices, later, pushMsg, sendQuote],
  );
  const agentChoose = useCallback(
    (convId: string, quoteId: string, others: string[]) => {
      decideQuote(convId, quoteId, true);
      simReply(convId, "Siap kak, terima kasih. Sampai ketemu sesuai jadwal ya.", 1200);
      const now = Date.now();
      setS((cur) => ({
        ...cur,
        convs: cur.convs.map((c) =>
          others.includes(c.id)
            ? {
                ...c,
                quotes: c.quotes.map((q) => (q.status === "sent" ? { ...q, status: "declined" as const } : q)),
                messages: [...c.messages, { id: uid(), from: "me", kind: "text", text: "Terima kasih kak sudah membalas. Kali ini saya pilih penyedia lain dulu ya.", at: now }, { id: uid(), from: "system", kind: "system", text: "Kamu memilih penyedia lain lewat Agen Cari.", at: now }],
                lastAt: now,
              }
            : c,
        ),
      }));
    },
    [decideQuote, simReply],
  );

  const sysMsg = (text: string): Msg => ({ id: uid(), from: "system", kind: "system", text, at: Date.now() });
  const patchJob = useCallback(
    (convId: string, fn: (j: Job) => Job, note?: string) =>
      patchConv(convId, (c) => (c.job ? { ...c, job: fn(c.job), messages: note ? [...c.messages, sysMsg(note)] : c.messages, lastAt: Date.now() } : c)),
    [patchConv],
  );

  const payJob = useCallback(
    (convId: string, method: PayMethod) => {
      const c = s.convs.find((x) => x.id === convId);
      const amount = c?.quotes.find((q) => q.status === "accepted")?.price ?? null;
      const pay: Payment = { method, status: method === "oper" ? "held" : "marked_paid", amount, at: Date.now() };
      patchJob(convId, (j) => ({ ...j, pay }), method === "oper" ? "🧪 Sandbox: pembayaran lewat Oper berhasil. Dana DITAHAN sampai pekerjaan dikonfirmasi." : "Peminta menandai sudah bayar langsung ke penyedia. Menunggu penyedia konfirmasi uang diterima.");
      if (c?.myRole === "requester" && method === "direct") {
        later(1800, () => {
          patchJob(convId, (j) => (j.pay ? { ...j, pay: { ...j.pay, status: "received", at: Date.now() } } : j), "Penyedia mengonfirmasi uang sudah diterima.");
        });
      }
    },
    [s.convs, patchJob, later],
  );

  /** Penyedia menarik penawaran yang belum dijawab. */
  const withdrawQuote = useCallback(
    (convId: string, quoteId: string) =>
      patchConv(convId, (c) => ({ ...c, quotes: c.quotes.map((q) => (q.id === quoteId && q.status === "sent" ? { ...q, status: "withdrawn" as const } : q)), messages: [...c.messages, sysMsg("Penawaran ditarik oleh penyedia.")], lastAt: Date.now() })),
    [patchConv],
  );

  /** Laporkan pesan atau pekerjaan (rambu keamanan, PRD M13 + BE-20). Di demo laporan disimpan di perangkat. */
  const report = useCallback(
    (convId: string, reason: string, onJob = false) => {
      if (onJob) patchJob(convId, (j) => ({ ...j, reportedAt: Date.now() }), "Laporan masalah diterima. Dana tetap ditahan sampai tim Oper meninjau. 🧪 Di demo, laporan disimpan di perangkat ini.");
      else patchConv(convId, (c) => ({ ...c, messages: [...c.messages, sysMsg(`Laporan terkirim ke tim Oper: ${reason}. 🧪 Di demo, laporan disimpan di perangkat ini.`)], lastAt: Date.now() }));
      toast("Laporan terkirim");
    },
    [patchJob, patchConv, toast],
  );

  /** Batal sebelum mulai; kalau dibayar lewat Oper, dana dikembalikan. */
  const cancelJob = useCallback(
    (convId: string, reason: string) => {
      const now = Date.now();
      patchConv(convId, (c) => {
        if (!c.job || c.job.status !== "agreed") return c;
        const refund = c.job.pay?.method === "oper";
        const pay = refund ? { ...c.job.pay!, status: "refunded" as const, at: now } : c.job.pay;
        const msgs = [sysMsg(`Pekerjaan dibatalkan sebelum dimulai${reason ? `: ${reason}` : ""}.`), ...(refund ? [sysMsg("🧪 Sandbox: dana dikembalikan ke peminta.")] : [])];
        return { ...c, job: { ...c.job, status: "cancelled", cancelledAt: now, pay }, messages: [...c.messages, ...msgs], lastAt: now };
      });
    },
    [patchConv],
  );

  const receivePay = useCallback(
    (convId: string) => patchJob(convId, (j) => (j.pay ? { ...j, pay: { ...j.pay, status: "received", at: Date.now() } } : j), "Penyedia mengonfirmasi uang sudah diterima."),
    [patchJob],
  );

  const confirmJob = useCallback(
    (convId: string, r: Pick<Review, "stars" | "tags" | "comment">) => {
      const c = s.convs.find((x) => x.id === convId);
      if (!c) return;
      const svc = allServices.find((x) => x.id === c.serviceId);
      const review: Review = { ...r, id: uid(), providerId: c.otherProviderId ?? "me", by: PERSONA[s.role].name, at: Date.now(), category: svc?.category };
      const now = Date.now();
      patchConv(convId, (x) => {
        if (!x.job) return x;
        const pay = x.job.pay?.method === "oper" ? { ...x.job.pay, status: "released" as const, at: now } : x.job.pay;
        const msgs = [sysMsg("Peminta mengonfirmasi pekerjaan selesai.")];
        if (pay?.status === "released") msgs.push(sysMsg("🧪 Sandbox: dana dilepas ke penyedia."));
        msgs.push(sysMsg(`Ulasan ★${r.stars} masuk ke profil penyedia.`));
        return { ...x, job: { ...x.job, status: "done", confirmedAt: now, pay, review }, feedback: { fulfilled: true, recommend: r.stars >= 4 }, messages: [...x.messages, ...msgs], lastAt: now };
      });
      setS((cur) => ({ ...cur, reviews: [review, ...cur.reviews] }));
      toast("Terima kasih! Ulasanmu sudah tampil di profil penyedia");
    },
    [s.convs, s.role, allServices, patchConv, toast],
  );

  const giveFeedback = useCallback((convId: string, fulfilled: boolean, recommend: boolean) => patchConv(convId, (c) => ({ ...c, feedback: { fulfilled, recommend } })), [patchConv]);

  const postNeed = useCallback(
    (card: NeedCard) => {
      const id = uid();
      const need: Need = { id, author: PERSONA[s.role].name, mine: true, category: card.category, text: card.text, areas: card.areas.length ? card.areas : [s.area], routeFrom: card.routeFrom, routeTo: card.routeTo, neededText: card.neededText, duration: card.duration, budget: card.budget, createdAt: Date.now(), offers: 0, status: "open" };
      setS((cur) => ({ ...cur, needs: [need, ...cur.needs] }));
      const reach = withNeighbors(need.areas);
      const matches = listedServices.filter((x) => x.providerId !== "me" && (!card.category || x.category === card.category) && x.areas.some((a) => reach.includes(a))).filter((x, i, arr) => arr.findIndex((y) => y.providerId === x.providerId) === i).slice(0, 2);
      matches.forEach((svc, i) => {
        later(3500 + i * 3500, () => {
          const p = provider(svc.providerId);
          const cid = uid();
          const pkg = svc.packages.find((x) => x.priceMin != null);
          const price = card.budget ? Math.round((card.budget * (i === 0 ? 1 : 1.1)) / 1000) * 1000 : (pkg?.priceMin ?? null);
          const qid = uid();
          const conv: Conversation = {
            id: cid, serviceId: svc.id, needId: id, myRole: "requester", otherName: p.name, otherProviderId: p.id,
            messages: [
              { id: uid(), from: "system", kind: "system", text: `${p.name} menawarkan bantuan untuk postingan Butuh-mu.`, at: Date.now() },
              { id: uid(), from: "me", kind: "need_card", card, at: Date.now() },
              { id: uid(), from: "them", kind: "text", text: `Halo kak, saya ${p.name}. Bisa bantu, ini penawarannya ya.`, at: Date.now() },
              { id: uid(), from: "them", kind: "quote", quoteId: qid, at: Date.now() },
            ],
            quotes: [{ id: qid, price, unit: pkg?.unit === "trip" ? "trip" : null, when: card.neededText, note: svc.terms, status: "sent", from: "them", at: Date.now() }],
            job: null, feedback: null, unread: 2, lastAt: Date.now(),
          };
          setS((cur) => ({ ...cur, convs: [conv, ...cur.convs], needs: cur.needs.map((n) => (n.id === id ? { ...n, offers: n.offers + 1 } : n)) }));
          toast(`${p.name} menawarkan bantuan`);
        });
      });
      return id;
    },
    [s.role, s.area, listedServices, later, toast],
  );

  const offerHelp = useCallback(
    (needId: string) => {
      const existing = s.convs.find((c) => c.needId === needId && c.myRole === "provider");
      if (existing) return existing.id;
      const need = s.needs.find((n) => n.id === needId)!;
      const svc = myProviderServices.find((x) => x.category === need.category) ?? myProviderServices[0];
      const id = uid();
      const card: NeedCard = { category: need.category, text: need.text, areas: need.areas, routeFrom: need.routeFrom, routeTo: need.routeTo, neededText: need.neededText, duration: need.duration, budget: need.budget };
      const conv: Conversation = { id, serviceId: svc?.id ?? null, needId, myRole: "provider", otherName: need.author, otherProviderId: null, messages: [{ id: uid(), from: "system", kind: "system", text: "Kamu menawarkan bantuan dari papan Sekitar.", at: Date.now() }, { id: uid(), from: "them", kind: "need_card", card, at: Date.now() }], quotes: [], job: null, feedback: null, unread: 0, lastAt: Date.now() };
      setS((cur) => ({ ...cur, convs: [conv, ...cur.convs], offeredNeeds: [...cur.offeredNeeds, needId], needs: cur.needs.map((n) => (n.id === needId ? { ...n, offers: n.offers + 1 } : n)) }));
      return id;
    },
    [s.convs, s.needs, myProviderServices],
  );

  const publishService = useCallback((svc: Omit<Service, "id" | "providerId" | "createdDaysAgo">) => {
    const id = `s-me-${uid()}`;
    setS((cur) => ({ ...cur, myServices: [{ ...svc, id, providerId: "me", createdDaysAgo: 0 }, ...cur.myServices] }));
    return id;
  }, []);

  const patchService = useCallback((id: string, patch: ServicePatch) => {
    setS((cur) => ({ ...cur, svcPatch: { ...(cur.svcPatch ?? {}), [id]: { ...(cur.svcPatch ?? {})[id], ...patch } } }));
  }, []);
  const addShot = useCallback((shot: Omit<WorkShot, "id" | "at">) => {
    const id = `shot-${uid()}`;
    setS((cur) => ({ ...cur, shots: [{ ...shot, id, at: Date.now() }, ...(cur.shots ?? [])] }));
    return id;
  }, []);
  const removeShot = useCallback((id: string) => {
    setS((cur) => ({ ...cur, shots: (cur.shots ?? []).filter((x) => x.id !== id) }));
  }, []);
  const editProfile = useCallback((providerId: string, patch: ProfileEdit) => {
    setS((cur) => ({ ...cur, profiles: { ...(cur.profiles ?? {}), [providerId]: { ...(cur.profiles ?? {})[providerId], ...patch } } }));
  }, []);
  const replyReview = useCallback((reviewId: string, text: string) => {
    setS((cur) => ({ ...cur, replies: { ...(cur.replies ?? {}), [reviewId]: text } }));
  }, []);

  const setView = useCallback((id: string | null) => {
    viewing.current = id;
    if (id) setS((cur) => ({ ...cur, convs: cur.convs.map((c) => (c.id === id && c.unread ? { ...c, unread: 0 } : c)) }));
  }, []);

  const set = useCallback(<K extends keyof State>(k: K, v: State[K]) => setS((cur) => ({ ...cur, [k]: v })), []);

  const addPlan = useCallback(
    (p: Omit<Plan, "id" | "done" | "at">) => {
      setS((cur) => ({ ...cur, plans: [...(cur.plans ?? []), { ...p, id: uid(), done: false, at: Date.now() }] }));
      toast("Rencana disimpan");
    },
    [toast],
  );
  const togglePlan = useCallback((id: string) => setS((cur) => ({ ...cur, plans: (cur.plans ?? []).map((p) => (p.id === id ? { ...p, done: !p.done } : p)) })), []);
  const removePlan = useCallback((id: string) => setS((cur) => ({ ...cur, plans: (cur.plans ?? []).filter((p) => p.id !== id) })), []);

  const togglePref = useCallback(
    (id: string) => {
      const on = !s.prefs.includes(id);
      setS((cur) => ({ ...cur, prefs: on ? [id, ...cur.prefs.filter((x) => x !== id)] : cur.prefs.filter((x) => x !== id) }));
      toast(on ? "Disimpan sebagai preferensi. Agen Cari akan mengutamakannya." : "Dihapus dari preferensi");
    },
    [s.prefs, toast],
  );

  const placeOrder = useCallback(
    (serviceId: string, opts: { convId?: string; price?: number | null; unit?: string | null; accepted?: boolean } = {}) => {
      const svc = allServices.find((x) => x.id === serviceId);
      if (!svc) return null;
      const p = provider(svc.providerId);
      const now = Date.now();
      const existing = opts.convId ? s.convs.find((c) => c.id === opts.convId) : s.convs.find((c) => c.serviceId === serviceId && !c.needId && c.myRole === "requester");
      const convId = existing?.id ?? uid();
      const comes = comesToUser(svc);
      const acceptAt = opts.accepted ? now : now + ACCEPT_AFTER;
      const pkg = [...svc.packages].filter((x) => x.priceMin != null).sort((a, b) => a.priceMin! - b.priceMin!)[0];
      const order: Order = { id: uid(), serviceId, convId, createdAt: now, acceptAt, comes, startAt: comes ? acceptAt + DEPART_AFTER : null, dur: DUR, price: opts.price ?? pkg?.priceMin ?? null, unit: opts.unit ?? pkg?.unit ?? null, doneAt: null };
      const sys: Msg = { id: uid(), from: "system", kind: "system", text: opts.accepted ? "Pesanan dibuat dari penawaran yang kamu setujui." : "Pesanan dibuat lewat Pesan sekarang. Menunggu konfirmasi penjual.", at: now };
      setS((cur) => {
        const has = cur.convs.some((c) => c.id === convId);
        const convs = has
          ? cur.convs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, sys], lastAt: now } : c))
          : [{ id: convId, serviceId, needId: null, myRole: "requester" as const, otherName: p.name, otherProviderId: p.id, messages: [sys], quotes: [], job: null, feedback: null, unread: 0, lastAt: now }, ...cur.convs];
        return { ...cur, convs, orders: [order, ...cur.orders] };
      });
      if (!opts.accepted) {
        later(ACCEPT_AFTER, () => {
          patchConv(convId, (c) => ({ ...c, job: c.job ?? { status: "agreed", agreedAt: Date.now() }, messages: [...c.messages, { id: uid(), from: "system", kind: "system", text: "Penjual menerima pesanan. Pekerjaan tercatat: Disepakati.", at: Date.now() }] }));
          pushMsg(convId, { from: "them", kind: "text", text: comes ? "Pesanan diterima ya kak. Saya siap-siap berangkat ke lokasi kakak." : "Pesanan diterima ya kak. Silakan datang ke tempat saya, alamat lengkap saya kirim di sini." });
        });
      }
      return order.id;
    },
    [allServices, s.convs, later, patchConv, pushMsg],
  );

  const finishOrder = useCallback(
    (id: string) => {
      const o = s.orders.find((x) => x.id === id);
      setS((cur) => ({ ...cur, orders: cur.orders.map((x) => (x.id === id ? { ...x, doneAt: Date.now() } : x)) }));
      if (o) moveJob(o.convId, "done");
    },
    [s.orders, moveJob],
  );

  const signIn = useCallback((user: User, area?: AreaCode) => {
    setS((cur) => ({ ...cur, user, role: user.role, area: area ?? cur.area }));
  }, []);

  const signOut = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setS((cur) => ({ ...initial(), theme: cur.theme, model: cur.model }));
  }, []);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setS((cur) => ({ ...initial(), user: cur.user, role: cur.role, area: cur.area, theme: cur.theme, model: cur.model }));
    toast("Data demo direset");
  }, [toast]);

  const visibleConvs = useMemo(() => s.convs.filter((c) => c.myRole === s.role).sort((a, b) => b.lastAt - a.lastAt), [s.convs, s.role]);
  const unread = visibleConvs.reduce((a, c) => a + c.unread, 0);

  return {
    ...s, plans: s.plans ?? [], svcPatch, shots: s.shots ?? [], profiles: s.profiles ?? {}, replies: s.replies ?? {}, ready, persona, allServices, listedServices, isPaused, isFull, myProviderId, myProviderServices, convs: visibleConvs, allConvs: s.convs, unread, toastMsg,
    set, signIn, signOut, toast, togglePref, placeOrder, finishOrder, openServiceChat, agentAsk, agentChoose, askFollowup, sendText, sendNeedCard, acceptQuote, myQuote, moveJob, giveFeedback, payJob, receivePay, report, cancelJob, withdrawQuote, confirmJob, addPlan, togglePlan, removePlan, postNeed, offerHelp, publishService, patchService, addShot, removeShot, editProfile, replyReview, setView, reset,
    providers: PROVIDERS,
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const v = useOperState();
  return <StoreCtx.Provider value={v}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const v = useContext(StoreCtx);
  if (!v) throw new Error("StoreProvider missing");
  return v;
}
