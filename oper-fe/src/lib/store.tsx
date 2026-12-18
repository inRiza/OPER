"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AREA_CENTER, areaOf, withNeighbors, type AreaCode, type CategoryCode, type LatLng } from "@oper/be/domain";
import { PROVIDERS, SERVICES, provider, registerProviders, seedNeeds, type Need, type Provider, type Service } from "@oper/be/seed";
import type { NeedCard } from "@oper/be/agent/parse";
import { DEFAULT_MODEL, type ModelId } from "@oper/be/agent/models";
import { simAnswer } from "./sim";
import { DEPART_AFTER, DUR, comesToUser, type Order } from "./orders";
import { serviceInput } from "./serviceInput";
import { fromLive, isLiveProvider, localId, mergeLive, stable, toLive, type LiveConv } from "@oper/be/live";

export type LiveStatus = "off" | "loading" | "ok" | "offline";
const WAIT_FOREVER = 8.64e15;

import type { Conversation, Job, Msg, Payment, PayMethod, PayStatus, Quote, QuoteStatus, JobStatus, Review, Role } from "@oper/be/chat";
export type { Conversation, Job, Msg, Payment, PayMethod, PayStatus, Quote, QuoteStatus, JobStatus, Review, Role };


/** Akun dari server (sesi di cookie httpOnly). `providerId` terisi setelah profil penyedia dibuat. */
export type User = {
  id?: string;
  name: string;
  email: string;
  role: Role;
  demo: boolean;
  providerId?: string | null;
  /** Profil kebutuhan peminta dari pendaftaran: jenis jasa yang sering dibutuhkan (dipakai Beranda dan Agen Cari). */
  interests?: CategoryCode[];
  /** true = lebih suka penyedia yang menjemput/datang. Dipakai urutan hasil dan prompt Agen Cari. */
  pickupPref?: boolean | null;
  /** Deskripsi kebutuhan dengan kata-kata sendiri (pendaftaran / Saya). Dibaca Agen Cari sebagai preferensi. */
  note?: string | null;
  /** Titik di peta (pendaftaran / Saya). Dipakai untuk jarak; area mengikuti titik ini. */
  loc?: LatLng | null;
};
/** Lokasi sementara di Beranda: dari GPS atau titik yang dipilih di peta (tidak disimpan ke profil). */
export type Here = { loc: LatLng; kind: "gps" | "map" };
/** Rencana peminta: kebutuhan yang dijadwalkan sebelum mencari penyedia. */
/** Foto hasil kerja yang diunggah penyedia sendiri (disimpan di perangkat untuk prototipe). */
export type WorkShot = { id: string; providerId: string; serviceId: string | null; convId: string | null; caption: string; img: string; at: number };
/** Pengaturan halaman penyedia: bio, jam balas, foto contoh yang disembunyikan, foto yang disematkan. */
export type ProfileEdit = { bio?: string; replyMin?: number | null; hideSamples?: boolean; pinned?: string[] };
export type ServicePatch = Partial<Pick<Service, "title" | "description" | "areas" | "packages" | "pickup" | "terms">> & { paused?: boolean; removed?: boolean; fullOn?: string };

/**
 * Rencana = jadwal siaran kebutuhan. Pada tanggal+jam itu kebutuhannya otomatis diposting ke penyedia sekitar
 * (atau lebih cepat lewat "Posting sekarang"). Mingguan: setelah diposting, jadwal maju 7 hari.
 */
export type Plan = {
  id: string;
  title: string;
  category: string | null;
  /** Deskripsi jasa bila kategori "Jasa lainnya". */
  desc?: string | null;
  date: string;
  time: string | null;
  budget: number | null;
  note: string | null;
  weekly: boolean;
  status?: "scheduled" | "posted";
  needId?: string | null;
  postedAt?: number | null;
  /** Seri broadcast di server (/api/needs). Server yang menayangkan ke penyedia sungguhan tepat waktu. */
  seriesId?: string | null;
  /** Data lama sebelum penjadwalan: dianggap sudah selesai. */
  done?: boolean;
  at: number;
};
/** Kartu kebutuhan dari rencana. */
export function planCard(p: Pick<Plan, "title" | "desc" | "note" | "category" | "budget" | "date" | "time">): NeedCard {
  const due = new Date(planDue(p));
  const when = `${due.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "short" })} ${String(due.getHours()).padStart(2, "0")}.${String(due.getMinutes()).padStart(2, "0")}`;
  const text = [p.desc ? `${p.title}: ${p.desc}` : p.title, p.note].filter(Boolean).join(". ");
  return { category: (p.category as CategoryCode | null) ?? null, text, areas: [], routeFrom: null, routeTo: null, neededText: when, duration: null, budget: p.budget };
}

/** Kirim broadcast ke server. Mengembalikan id seri, atau null bila gagal (simulasi lokal tetap jalan). */
async function broadcastNeed(b: { card: NeedCard; title?: string; loc: LatLng | null; postAt?: number; weekly?: boolean }): Promise<string | null> {
  const text = b.card.text.trim();
  const title = (b.title ?? text.split(/[.:\n]/)[0]).trim().slice(0, 60);
  try {
    const r = await fetch("/api/needs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category: b.card.category, title, body: text, neededText: b.card.neededText, budget: b.card.budget, postAt: b.postAt, weekly: b.weekly, loc: b.loc }),
    });
    if (!r.ok) return null;
    return ((await r.json()) as { seriesId: string }).seriesId;
  } catch {
    return null;
  }
}

export const planStatus = (p: Plan): "scheduled" | "posted" => p.status ?? (p.done ? "posted" : "scheduled");
/** Waktu siaran (ms) dari tanggal + jam rencana, waktu lokal. */
export const planDue = (p: Pick<Plan, "date" | "time">) => {
  const [y, m, d] = p.date.split("-").map(Number);
  const [h, mi] = (p.time ?? "09:00").split(":").map(Number);
  return new Date(y, m - 1, d, h, mi).getTime();
};

type State = {
  user: User | null;
  area: AreaCode;
  role: Role;
  model: ModelId;
  navCollapsed: boolean;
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
  /** Epoch data demo di server; berubah saat reset, supaya semua perangkat ikut bersih. */
  liveEpoch?: number;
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
  return { user: null, area: "sekeloa", role: "requester", model: DEFAULT_MODEL, navCollapsed: false, needs: seedNeeds(Date.now()), convs: [], prefs: [], orders: [], offeredNeeds: [], reviews: [], plans: [], svcPatch: {}, shots: [], profiles: {}, replies: {} };
}

type Ctx = ReturnType<typeof useOperState>;
const StoreCtx = createContext<Ctx | null>(null);

function useOperState() {
  const [s, setS] = useState<State>(initial);
  // Lokasi sementara (GPS / titik di peta) untuk sesi ini. Kosong = alamat domisili dari profil.
  const [here, setHere] = useState<Here | null>(null);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ id: string; text: string } | null>(null);
  const viewing = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<State>;
        // Peran mengikuti akun (tidak bisa diganti manual). Data lama yang sempat diganti dikembalikan.
        const role = saved.user ? (saved.user.providerId ? "provider" : saved.user.role) : saved.role;
        setS((cur) => ({ ...cur, ...saved, ...(role ? { role } : {}) }));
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

  // Penyedia aktif = profil penyedia akun ini di server (null sampai mendaftar)
  const persona = { ...PERSONA[s.role], name: s.user?.name ?? PERSONA[s.role].name, providerId: s.user ? (s.user.providerId ?? null) : PERSONA[s.role].providerId };
  // Identitas untuk percakapan live: peminta = akun yang masuk (akun demo = Sari), penyedia = Pak Asep.
  const reqId = s.user ? (s.user.demo ? "demo:sari" : `u:${s.user.email.toLowerCase()}`) : null;
  const reqName = s.user && !s.user.demo ? s.user.name : PERSONA.requester.name;
  const liveMeta = useCallback(
    (providerId: string) => (reqId && isLiveProvider(providerId) ? { requesterId: reqId, requesterName: reqName, providerId, providerName: provider(providerId).name } : undefined),
    [reqId, reqName],
  );
  const isLive = useCallback((convId: string) => !!s.convs.find((c) => c.id === convId)?.live, [s.convs]);

  // Katalog dari database: layanan yang diterbitkan akun mana pun langsung terlihat semua akun
  const [catalog, setCatalog] = useState<{ services: Service[]; providers: Provider[] } | null>(null);
  // true setelah percobaan pertama memuat katalog selesai (berhasil atau gagal → pakai data seed)
  const [catalogSettled, setCatalogSettled] = useState(false);
  const refreshCatalog = useCallback(
    () =>
      fetch("/api/services", { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<{ services: Service[]; providers: Provider[] }>) : null))
        .then((d) => {
          if (!d) return;
          registerProviders(d.providers);
          setCatalog(d);
        })
        .catch(() => {})
        .then(() => setCatalogSettled(true)),
    [],
  );
  const userKey = s.user?.id ?? "";
  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog, userKey]);
  // Jasa dari database (bukan seed) disimpan di server; suntingan lokal hanya untuk data seed demo.
  const serverOwned = useMemo(() => new Set((catalog?.providers ?? []).filter((p) => !p.isSeed).map((p) => p.id)), [catalog]);

  const svcPatch = useMemo(() => s.svcPatch ?? {}, [s.svcPatch]);
  // Semua jasa yang masih ada (termasuk yang dijeda) dengan suntingan penyedia diterapkan.
  const allServices = useMemo(
    () =>
      (catalog?.services ?? SERVICES)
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
    [catalog, svcPatch],
  );
  const isPaused = useCallback((id: string) => !!svcPatch[id]?.paused || allServices.find((x) => x.id === id)?.status === "paused", [svcPatch, allServices]);
  // Kuota harian (PRD FE-10): penyedia menandai "penuh hari ini"; besok otomatis buka lagi.
  const isFull = useCallback((id: string) => svcPatch[id]?.fullOn === todayKey(), [svcPatch]);
  // Jasa yang tampil di pencarian, beranda, dan Agen Cari: yang dijeda disembunyikan.
  const listedServices = useMemo(() => allServices.filter((x) => !svcPatch[x.id]?.paused && x.status !== "paused"), [allServices, svcPatch]);
  const myProviderId = persona.providerId ?? "me";
  const myProviderServices = useMemo(
    () => allServices.filter((x) => persona.providerId && x.providerId === persona.providerId),
    [allServices, persona.providerId],
  );
  const setProviderId = useCallback((providerId: string) => setS((cur) => (cur.user ? { ...cur, user: { ...cur.user, providerId }, role: "provider" } : cur)), []);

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
          const reveal: Msg[] = accept ? [{ id: uid(), from: "system", kind: "system", text: `Kontak dibuka pukul ${jam} karena penawaran disepakati. Hanya kalian berdua yang bisa melihatnya.`, at: Date.now() }] : [];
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
      if (c?.myRole === "provider" && to === "done" && !c.live) {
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
      if (!isLive(convId)) simReply(convId, reply, 1600);
    },
    [pushMsg, simReply, isLive],
  );

  const openServiceChat = useCallback(
    (serviceId: string) => {
      const existing = s.convs.find((c) => c.serviceId === serviceId && !c.needId && c.myRole === "requester");
      if (existing) return existing.id;
      const svc = allServices.find((x) => x.id === serviceId)!;
      const p = provider(svc.providerId);
      const id = uid();
      const conv: Conversation = { id, serviceId, needId: null, myRole: "requester", otherName: p.name, otherProviderId: p.id, messages: [{ id: uid(), from: "system", kind: "system", text: "Percakapan dimulai dari profil jasa. Kontak tidak perlu dibagikan.", at: Date.now() }], quotes: [], job: null, feedback: null, unread: 0, lastAt: Date.now(), live: liveMeta(p.id) };
      setS((cur) => ({ ...cur, convs: [conv, ...cur.convs] }));
      return id;
    },
    [s.convs, allServices, liveMeta],
  );

  const sendText = useCallback(
    (convId: string, text: string) => {
      pushMsg(convId, { from: "me", kind: "text", text });
      const c = s.convs.find((x) => x.id === convId);
      if (!c || c.live) return;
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
      if (!c || c.myRole !== "requester" || c.live) return;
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
      if (accept && !c?.live) simReply(convId, "Terima kasih kak, sampai ketemu sesuai jadwal ya 🙏", 1200);
    },
    [decideQuote, s.convs, simReply],
  );

  const myQuote = useCallback(
    (convId: string, q: Pick<Quote, "price" | "unit" | "when" | "note">) => {
      const qid = sendQuote(convId, "me", q);
      const c = s.convs.find((x) => x.id === convId);
      if (c?.myRole === "provider" && !c.live) later(2400, () => {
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
            { id: uid(), from: "system", kind: "system", text: "Ditanyakan lewat Agen Cari.", at: now },
            { id: uid(), from: "me", kind: "text", text, at: now },
          ];
          if (isNew) {
            convs = [{ id: convId, serviceId, needId: null, myRole: "requester", otherName: p.name, otherProviderId: p.id, messages: msgs, quotes: [], job: null, feedback: null, unread: 0, lastAt: now, live: liveMeta(p.id) }, ...convs];
          } else {
            convs = convs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, ...msgs], lastAt: now } : c));
          }
        }
        return { ...cur, convs };
      });
      plan.forEach(({ serviceId, convId }, i) => {
        const svc = allServices.find((x) => x.id === serviceId);
        // Penyedia live membalas sendiri dari akunnya.
        if (!svc || liveMeta(svc.providerId)) return;
        const a = simAnswer(svc, i, text);
        later(a.delay, () => pushMsg(convId, { from: "them", kind: "text", text: a.text }));
        later(a.delay + 900, () => sendQuote(convId, "them", a.quote));
      });
      return { at: now, items: plan.map(({ serviceId, convId }) => ({ serviceId, convId })) };
    },
    [s.convs, allServices, later, pushMsg, sendQuote, liveMeta],
  );
  const agentChoose = useCallback(
    (convId: string, quoteId: string, others: string[]) => {
      decideQuote(convId, quoteId, true);
      if (!isLive(convId)) simReply(convId, "Siap kak, terima kasih. Sampai ketemu sesuai jadwal ya.", 1200);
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
    [decideQuote, simReply, isLive],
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
      const amount = c?.quotes.find((q) => q.status === "accepted")?.price ?? c?.orderReq?.price ?? null;
      const pay: Payment = { method, status: method === "oper" ? "held" : "marked_paid", amount, at: Date.now() };
      patchJob(convId, (j) => ({ ...j, pay }), method === "oper" ? "🧪 Sandbox: pembayaran lewat Oper berhasil. Dana DITAHAN sampai pekerjaan dikonfirmasi." : "Peminta menandai sudah bayar langsung ke penyedia. Menunggu penyedia konfirmasi uang diterima.");
      if (c?.myRole === "requester" && method === "direct" && !c.live) {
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
      // Laporan pesan tidak ditulis ke percakapan bersama, supaya pihak yang dilaporkan tidak melihatnya.
      else if (!isLive(convId)) patchConv(convId, (c) => ({ ...c, messages: [...c.messages, sysMsg(`Laporan terkirim ke tim Oper: ${reason}. 🧪 Di demo, laporan disimpan di perangkat ini.`)], lastAt: Date.now() }));
      toast("Laporan terkirim");
    },
    [patchJob, patchConv, toast, isLive],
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
    (card: NeedCard, opts: { remote?: boolean; title?: string } = {}) => {
      const id = uid();
      // Siarkan juga ke server supaya penyedia sungguhan melihatnya di inbox (acc manual).
      if (s.user && opts.remote !== false) void broadcastNeed({ card, title: opts.title, loc: here?.loc ?? s.user.loc ?? null });
      const need: Need = { id, author: PERSONA[s.role].name, mine: true, category: card.category, text: card.text, areas: card.areas.length ? card.areas : [s.area], routeFrom: card.routeFrom, routeTo: card.routeTo, neededText: card.neededText, duration: card.duration, budget: card.budget, createdAt: Date.now(), offers: 0, status: "open" };
      setS((cur) => ({ ...cur, needs: [need, ...cur.needs] }));
      const reach = withNeighbors(need.areas);
      const matches = listedServices.filter((x) => x.providerId !== "me" && !isLiveProvider(x.providerId) && (!card.category || x.category === card.category) && x.areas.some((a) => reach.includes(a))).filter((x, i, arr) => arr.findIndex((y) => y.providerId === x.providerId) === i).slice(0, 2);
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
    [s.role, s.area, s.user, here, listedServices, later, toast],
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


  const patchService = useCallback(
    (id: string, patch: ServicePatch) => {
      const svc = allServices.find((x) => x.id === id);
      // Jasa milik akun di database: jeda/hapus/ubah dikirim ke server supaya semua akun melihatnya.
      if (svc && serverOwned.has(svc.providerId)) {
        const { paused, removed, fullOn, ...edit } = patch;
        if ("fullOn" in patch) setS((cur) => ({ ...cur, svcPatch: { ...(cur.svcPatch ?? {}), [id]: { ...(cur.svcPatch ?? {})[id], fullOn } } }));
        const call = removed
          ? fetch(`/api/services/${id}`, { method: "DELETE" })
          : Object.keys(edit).length
            ? fetch(`/api/services/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...serviceInput({ ...svc, ...edit }), ...(paused !== undefined ? { status: paused ? "paused" : "active" } : {}) }) })
            : paused !== undefined
              ? fetch(`/api/services/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: paused ? "paused" : "active" }) })
              : null;
        call
          ?.then(async (r) => {
            if (!r.ok) toast(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "Perubahan gagal disimpan");
            return refreshCatalog();
          })
          .catch(() => toast("Perubahan gagal disimpan, cek koneksi"));
        return;
      }
      setS((cur) => ({ ...cur, svcPatch: { ...(cur.svcPatch ?? {}), [id]: { ...(cur.svcPatch ?? {})[id], ...patch } } }));
    },
    [allServices, serverOwned, refreshCatalog, toast],
  );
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
    (p: Omit<Plan, "id" | "done" | "at" | "status" | "needId" | "postedAt" | "seriesId">) => {
      const id = uid();
      setS((cur) => ({ ...cur, plans: [...(cur.plans ?? []), { ...p, id, status: "scheduled", needId: null, postedAt: null, seriesId: null, at: Date.now() }] }));
      toast("Jadwal posting disimpan");
      if (!s.user) return;
      const card = planCard(p);
      void broadcastNeed({ card, title: p.title, loc: here?.loc ?? s.user.loc ?? null, postAt: planDue(p), weekly: p.weekly }).then((seriesId) => {
        if (seriesId) setS((cur) => ({ ...cur, plans: (cur.plans ?? []).map((x) => (x.id === id ? { ...x, seriesId } : x)) }));
      });
    },
    [s.user, here, toast],
  );
  /** Siarkan rencana sebagai kebutuhan (otomatis saat jatuh tempo, atau manual "Posting sekarang"). */
  const postPlan = useCallback(
    (id: string, manual = false) => {
      const p = (s.plans ?? []).find((x) => x.id === id);
      if (!p || planStatus(p) !== "scheduled") return;
      // Seri server: otomatis = server sudah menayangkan sendiri; manual = minta server tayangkan sekarang.
      if (p.seriesId && manual) void fetch(`/api/needs/series/${p.seriesId}`, { method: "PATCH" }).catch(() => {});
      const needId = postNeed({ ...planCard(p), areas: [s.area] }, { remote: !p.seriesId, title: p.title });
      const now = Date.now();
      setS((cur) => ({
        ...cur,
        plans: (cur.plans ?? []).map((x) => {
          if (x.id !== id) return x;
          if (!x.weekly) return { ...x, status: "posted", needId, postedAt: now };
          // Mingguan: maju ke minggu berikutnya yang belum lewat.
          let next = planDue(x) + 7 * 86400000;
          while (next <= now) next += 7 * 86400000;
          const d = new Date(next);
          const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          return { ...x, date, status: "scheduled", needId, postedAt: now };
        }),
      }));
      toast(manual ? "Kebutuhan diposting ke penyedia sekitar" : `Jadwal "${p.title}" diposting otomatis`);
    },
    [s.plans, s.area, postNeed, toast],
  );
  // Penjadwal: cek rencana yang jatuh tempo saat aplikasi dibuka dan tiap 30 detik.
  const postPlanRef = useRef(postPlan);
  useEffect(() => {
    postPlanRef.current = postPlan;
  });
  const plansRef = useRef(s.plans);
  useEffect(() => {
    plansRef.current = s.plans;
  });
  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      const now = Date.now();
      for (const p of plansRef.current ?? []) if (planStatus(p) === "scheduled" && planDue(p) <= now) postPlanRef.current(p.id);
    };
    const first = setTimeout(tick, 1500);
    const iv = setInterval(tick, 30000);
    return () => {
      clearTimeout(first);
      clearInterval(iv);
    };
  }, [ready]);
  const removePlan = useCallback((id: string) => {
    const p = (plansRef.current ?? []).find((x) => x.id === id);
    if (p?.seriesId) void fetch(`/api/needs/series/${p.seriesId}`, { method: "DELETE" }).catch(() => {});
    setS((cur) => ({ ...cur, plans: (cur.plans ?? []).filter((x) => x.id !== id) }));
  }, []);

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
      // Pesanan baru memakai percakapan yang sama hanya kalau belum ada pekerjaan di sana; kalau sudah, buka percakapan baru.
      const existing = opts.convId ? s.convs.find((c) => c.id === opts.convId) : s.convs.find((c) => c.serviceId === serviceId && !c.needId && c.myRole === "requester" && !c.job);
      const convId = existing?.id ?? uid();
      const comes = comesToUser(svc);
      const live = liveMeta(svc.providerId);
      // Tidak ada penerimaan otomatis: pesanan masuk ke inbox penyedia dan menunggu dia menerima dari akunnya.
      // Penyedia tanpa akun (data contoh) tidak pernah menerima, jadi pesanannya tetap menunggu.
      const waits = !opts.accepted;
      const acceptAt = waits ? WAIT_FOREVER : now;
      const pkg = [...svc.packages].filter((x) => x.priceMin != null).sort((a, b) => a.priceMin! - b.priceMin!)[0];
      const order: Order = { id: uid(), serviceId, convId, createdAt: now, acceptAt, comes, startAt: comes ? (waits ? WAIT_FOREVER : acceptAt + DEPART_AFTER) : null, dur: DUR, price: opts.price ?? pkg?.priceMin ?? null, unit: opts.unit ?? pkg?.unit ?? null, doneAt: null };
      const sys: Msg = { id: uid(), from: "system", kind: "system", text: opts.accepted ? "Pesanan dibuat dari penawaran yang disetujui." : "Pesanan dibuat lewat Pesan sekarang. Menunggu konfirmasi penjual.", at: now };
      const orderReq = waits ? { price: order.price, unit: order.unit, at: now, status: "waiting" as const } : undefined;
      setS((cur) => {
        const has = cur.convs.some((c) => c.id === convId);
        const convs = has
          ? cur.convs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, sys], lastAt: now, ...(orderReq ? { orderReq } : {}) } : c))
          : [{ id: convId, serviceId, needId: null, myRole: "requester" as const, otherName: p.name, otherProviderId: p.id, messages: [sys], quotes: [], job: null, feedback: null, unread: 0, lastAt: now, live, orderReq }, ...cur.convs];
        return { ...cur, convs, orders: [order, ...cur.orders] };
      });
      return order.id;
    },
    [allServices, s.convs, liveMeta],
  );

  /** Penyedia live memutuskan pesanan "Pesan sekarang". */
  const decideOrder = useCallback(
    (convId: string, accept: boolean) => {
      const now = Date.now();
      const jam = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
      patchConv(convId, (c) => {
        if (c.orderReq?.status !== "waiting") return c;
        const msgs = accept
          ? [sysMsg("Penjual menerima pesanan. Pekerjaan tercatat: Disepakati."), sysMsg(`Kontak dibuka pukul ${jam} karena pesanan diterima. Hanya kalian berdua yang bisa melihatnya.`)]
          : [sysMsg("Penjual menolak pesanan ini. Kamu tetap bisa chat untuk cari jadwal lain.")];
        return { ...c, orderReq: { ...c.orderReq, status: accept ? "accepted" : "declined" }, job: accept ? (c.job ?? { status: "agreed", agreedAt: now }) : c.job, messages: [...c.messages, ...msgs], lastAt: now };
      });
    },
    [patchConv],
  );

  // Pesanan yang menunggu penyedia live: waktunya diambil dari keputusan di percakapan; yang ditolak disembunyikan.
  const orders = useMemo(
    () =>
      s.orders.flatMap((o) => {
        if (o.acceptAt !== WAIT_FOREVER) return [o];
        const c = s.convs.find((x) => x.id === o.convId);
        if (c?.orderReq?.status === "declined") return [{ ...o, declined: true }];
        if (!c?.job) return [o];
        const at = c.job.agreedAt;
        return [{ ...o, acceptAt: at, startAt: o.comes ? at + DEPART_AFTER : null }];
      }),
    [s.orders, s.convs],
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
    fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setS((cur) => ({ ...initial(), model: cur.model }));
    setHere(null);
  }, []);

  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setS((cur) => ({ ...initial(), user: cur.user, role: cur.role, area: cur.area, model: cur.model }));
    toast("Data demo direset");
  }, [toast]);

  // ---- Sinkron percakapan live (Firestore lewat /api/live) ----
  const acked = useRef<Record<string, string>>({}); // salinan lokal → JSON versi server terakhir yang diketahui
  const ackedMsgs = useRef<Record<string, Set<string>>>({});
  const inflight = useRef<Set<string>>(new Set());
  const failedAt = useRef<Record<string, number>>({});
  const cursor = useRef(0);
  const [liveRaw, setLiveStatus] = useState<LiveStatus>("loading");
  const [sending, setSending] = useState<Record<string, "sending" | "error">>({});
  const [tick, setTick] = useState(0);
  const [resetting, setResetting] = useState(false);
  const convsRef = useRef(s.convs);
  const epochRef = useRef(s.liveEpoch);
  useEffect(() => {
    convsRef.current = s.convs;
    epochRef.current = s.liveEpoch;
  }, [s.convs, s.liveEpoch]);

  const markAcked = (lid: string, l: LiveConv) => {
    acked.current[lid] = stable(l);
    ackedMsgs.current[lid] = new Set(l.messages.map((m) => m.id));
  };

  /** Terapkan versi server ke salinan lokal, tanpa membuang perubahan lokal yang belum terkirim. */
  const applyServer = useCallback((l: LiveConv, role: Role, fresh: boolean) => {
    const lid = localId(l.id, role);
    markAcked(lid, l);
    setS((cur) => {
      const prev = cur.convs.find((c) => c.id === lid);
      let base = l;
      if (prev && !fresh) {
        const mine = toLive(prev);
        if (stable(mine) !== stable(l)) base = mergeLive(l, mine).conv;
      }
      const next = fromLive(base, role, prev);
      if (viewing.current === lid) next.unread = 0;
      return { ...cur, convs: prev ? cur.convs.map((c) => (c.id === lid ? next : c)) : [next, ...cur.convs] };
    });
  }, []);

  const push = useCallback(
    async (lid: string, l: LiveConv, role: Role) => {
      inflight.current.add(lid);
      setSending((x) => ({ ...x, [lid]: "sending" }));
      try {
        const r = await fetch("/api/live", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ conv: l }) });
        if (!r.ok) throw new Error(String(r.status));
        const out = (await r.json()) as { conv: LiveConv; rejected: string[] };
        inflight.current.delete(lid);
        delete failedAt.current[lid];
        if (out.rejected.length) toast("Penawaran ini sudah tidak berlaku. Pekerjaan sudah disepakati dengan penawaran lain.");
        // Kiriman yang ditolak: pakai versi server apa adanya.
        applyServer(out.conv, role, out.rejected.length > 0);
        setSending((x) => {
          const n = { ...x };
          delete n[lid];
          return n;
        });
        setLiveStatus("ok");
      } catch {
        inflight.current.delete(lid);
        failedAt.current[lid] = Date.now();
        setSending((x) => ({ ...x, [lid]: "error" }));
        setLiveStatus("offline");
        later(4000, () => setTick((t) => t + 1));
      }
    },
    [applyServer, later, toast],
  );

  // Penyedia: akun yang punya profil penyedia memakai id-nya sendiri; selain itu persona demo Pak Asep.
  const ident = s.user ? `${reqId}|${s.user.providerId ?? PERSONA.provider.providerId}` : null;
  const liveStatus: LiveStatus = !ready || !ident ? "off" : liveRaw;

  // Kirim salinan live yang berbeda dari versi server terakhir.
  useEffect(() => {
    if (!ready || liveStatus === "off" || liveStatus === "loading") return;
    for (const c of s.convs) {
      if (!c.live || inflight.current.has(c.id)) continue;
      const l = toLive(c);
      if (acked.current[c.id] === stable(l)) continue;
      const f = failedAt.current[c.id];
      if (f && Date.now() - f < 3500) continue;
      void push(c.id, l, c.myRole);
    }
  }, [s.convs, ready, liveStatus, tick, push]);

  // Ambil perubahan dari server secara berkala (lebih jarang saat tab tidak terlihat).
  useEffect(() => {
    if (!ready || !ident) return;
    const [req, prov] = ident.split("|");
    let stop = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const first = { done: false };
    if (!convsRef.current.some((c) => c.live)) cursor.current = 0;
    const poll = async () => {
      try {
        const r = await fetch(`/api/live?req=${encodeURIComponent(req)}&prov=${encodeURIComponent(prov)}&since=${first.done ? cursor.current : 0}`, { cache: "no-store" });
        if (!r.ok) throw new Error(String(r.status));
        const out = (await r.json()) as { convs: LiveConv[]; cursor: number; epoch: number };
        if (stop) return;
        if (epochRef.current !== undefined && out.epoch !== epochRef.current) {
          // Data demo direset dari perangkat lain: buang percakapan live di perangkat ini.
          acked.current = {};
          ackedMsgs.current = {};
          setS((cur) => ({ ...cur, liveEpoch: out.epoch, convs: cur.convs.filter((c) => !c.live), orders: cur.orders.filter((o) => o.acceptAt !== WAIT_FOREVER && !cur.convs.find((c) => c.id === o.convId)?.live) }));
          cursor.current = 0;
          first.done = false;
          timer = setTimeout(poll, 300);
          return;
        }
        if (epochRef.current === undefined) setS((cur) => ({ ...cur, liveEpoch: out.epoch }));
        for (const l of out.convs) {
          for (const role of ["requester", "provider"] as Role[]) {
            if (role === "requester" ? l.requesterId !== req : l.providerId !== prov) continue;
            const lid = localId(l.id, role);
            if (inflight.current.has(lid)) continue;
            if (acked.current[lid] === stable(l)) continue;
            applyServer(l, role, false);
          }
        }
        // Salinan live di perangkat ini yang tidak ada di server (mis. dibuat saat offline) tetap dikirim oleh efek kirim.
        cursor.current = Math.max(cursor.current, out.cursor);
        first.done = true;
        setLiveStatus("ok");
      } catch {
        if (stop) return;
        setLiveStatus("offline");
      }
      if (!stop) timer = setTimeout(poll, document.visibilityState === "visible" ? 2500 : 15000);
    };
    void poll();
    const wake = () => {
      if (document.visibilityState === "visible") {
        clearTimeout(timer);
        void poll();
      }
    };
    document.addEventListener("visibilitychange", wake);
    return () => {
      stop = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [ready, ident, applyServer]);

  /** Pesan milik sendiri yang belum diterima server. */
  const msgPending = useCallback(
    (convId: string, msgId: string) => {
      const c = s.convs.find((x) => x.id === convId);
      if (!c?.live) return false;
      return !ackedMsgs.current[convId]?.has(msgId);
    },
    // sending ikut supaya nilai diperbarui saat kiriman selesai
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.convs, sending],
  );
  const convSync = useCallback((convId: string) => sending[convId], [sending]);

  /** Reset data demo di server dan di perangkat ini (PRD BE-18). */
  const resetDemo = useCallback(async () => {
    setResetting(true);
    try {
      const r = await fetch("/api/demo/reset", { method: "POST" });
      if (!r.ok) throw new Error(String(r.status));
      const { epoch } = (await r.json()) as { epoch: number };
      timers.current.forEach(clearTimeout);
      acked.current = {};
      ackedMsgs.current = {};
      cursor.current = 0;
      setS((cur) => ({ ...initial(), user: cur.user, role: cur.role, area: cur.area, model: cur.model, liveEpoch: epoch }));
      toast("Data demo direset di semua perangkat");
    } catch {
      toast("Gagal reset: server data tidak tersambung. Coba lagi.");
    } finally {
      setResetting(false);
    }
  }, [toast]);

  // Ulasan dari percakapan live juga masuk ke profil penyedia di perangkat penyedia.
  const reviews = useMemo(() => {
    const have = new Set(s.reviews.map((r) => r.id));
    const extra = s.convs.filter((c) => c.live && c.myRole === "provider" && c.job?.review && !have.has(c.job.review.id)).map((c) => c.job!.review!);
    return extra.length ? [...extra, ...s.reviews] : s.reviews;
  }, [s.reviews, s.convs]);

  const visibleConvs = useMemo(() => s.convs.filter((c) => c.myRole === s.role).sort((a, b) => b.lastAt - a.lastAt), [s.convs, s.role]);
  const unread = visibleConvs.reduce((a, c) => a + c.unread, 0);
  // Titik asal untuk jarak: lokasi sementara, lalu domisili akun, lalu pusat area bila belum ditandai.
  const myLoc: LatLng = here?.loc ?? s.user?.loc ?? AREA_CENTER[s.area];
  const area: AreaCode = here ? areaOf(here.loc).area : s.area;

  return {
    ...s, plans: s.plans ?? [], svcPatch, shots: s.shots ?? [], profiles: s.profiles ?? {}, replies: s.replies ?? {}, ready, persona, allServices, listedServices, isPaused, isFull, myProviderId, myProviderServices, convs: visibleConvs, allConvs: s.convs, orders, reviews, liveStatus, msgPending, convSync, resetDemo, resetting, unread, toastMsg,
    set, signIn, signOut, toast, togglePref, placeOrder, finishOrder, openServiceChat, decideOrder, agentAsk, agentChoose, askFollowup, sendText, sendNeedCard, acceptQuote, myQuote, moveJob, giveFeedback, payJob, receivePay, report, cancelJob, withdrawQuote, confirmJob, addPlan, postPlan, removePlan, postNeed, offerHelp, patchService, addShot, removeShot, editProfile, replyReview, refreshCatalog, setProviderId, setView, reset, catalogReady: catalogSettled,
    providers: PROVIDERS,
    myLoc,
    area,
    /** Area domisili (tanpa lokasi sementara). */
    homeArea: s.area,
    here,
    setHere,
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
