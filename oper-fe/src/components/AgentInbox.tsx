"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Bot, Check, ClipboardList, MapPin, MessageCircle, Wallet, X } from "lucide-react";
import { areaLabel, rupiah, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { ConfirmDialog, Empty, Field } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Sesi agen pencari kerja (seperti cron): mulai di startAt, berjalan durationMin menit, mingguan opsional. */
export type AgentRun = { id: string; title: string; category: CategoryCode; desc: string | null; startAt: number; durationMin: number; weekly: boolean; maxKm: number; minBudget: number | null };
export type InboxItem = {
  id: string;
  title: string;
  body: string;
  category: CategoryCode | null;
  requesterName: string;
  area: AreaCode;
  distanceKm: number;
  neededText: string | null;
  budget: number | null;
  postedAt: number;
  foundAt: number;
  runTitle: string;
  score: number;
  reasons: string[];
  draft: { serviceId: string | null; price: number | null; unit: string | null; when: string | null };
};
type InboxData = { runs: AgentRun[]; items: InboxItem[]; hasServices: boolean; activeNow: boolean };

const WEEK = 7 * 86400000;
/** Jendela sesi yang memuat `t` atau berikutnya (sama dengan server). */
export function runWindow(r: AgentRun, t: number): { start: number; end: number } | null {
  const len = r.durationMin * 60000;
  if (!r.weekly) return t < r.startAt + len ? { start: r.startAt, end: r.startAt + len } : null;
  const k = Math.max(0, Math.floor((t - r.startAt) / WEEK));
  const start = r.startAt + k * WEEK;
  return t < start + len ? { start, end: start + len } : { start: start + WEEK, end: start + WEEK + len };
}
export type RunState = "scheduled" | "running" | "done";
export const runState = (r: AgentRun, now: number): RunState => {
  const w = runWindow(r, now);
  return !w ? "done" : w.start <= now ? "running" : "scheduled";
};
export const durText = (m: number) => (m < 60 ? `${m} menit` : `${m / 60} jam`);

const ago = (t: number) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m} mnt lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
};

/** Inbox penyedia + sesi agennya. Diperbarui tiap 30 detik saat tab terlihat (lebih sering saat ada sesi berjalan). */
export function useAgentInbox() {
  const { user } = useStore();
  // Akun penyedia baru tanpa layanan juga bisa: server membuatkan profil penyedia minimal.
  const pid = user && (user.providerId || user.role === "provider") ? user.id : null;
  const [data, setData] = useState<InboxData | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(async () => {
    if (!pid) return;
    try {
      const r = await fetch("/api/needs/inbox", { cache: "no-store" });
      if (!r.ok) throw new Error(String(r.status));
      setData((await r.json()) as InboxData);
      setError(false);
    } catch {
      setError(true);
    }
  }, [pid]);
  const running = !!data?.activeNow;
  useEffect(() => {
    if (!pid) return;
    const first = setTimeout(load, 0);
    const iv = setInterval(() => document.visibilityState === "visible" && load(), running ? 10000 : 30000);
    return () => {
      clearTimeout(first);
      clearInterval(iv);
    };
  }, [pid, load, running]);
  const drop = useCallback((id: string) => setData((d) => (d ? { ...d, items: d.items.filter((x) => x.id !== id) } : d)), []);
  const call = useCallback(
    async (url: string, init: RequestInit) => {
      const r = await fetch(url, { ...init, headers: { "content-type": "application/json" } });
      const out = (await r.json().catch(() => ({}))) as { error?: string };
      await load();
      return r.ok ? null : (out.error ?? "Gagal. Coba lagi.");
    },
    [load],
  );
  const createRun = useCallback((b: Omit<AgentRun, "id" | "title">) => call("/api/needs/agent-runs", { method: "POST", body: JSON.stringify(b) }), [call]);
  const startRun = useCallback((id: string) => call(`/api/needs/agent-runs/${id}/start`, { method: "POST" }), [call]);
  const deleteRun = useCallback((id: string) => call(`/api/needs/agent-runs/${id}`, { method: "DELETE" }), [call]);
  return { enabled: !!pid, data, error, reload: load, drop, setData, createRun, startRun, deleteRun };
}

/** Pesanan "Pesan sekarang" yang menunggu keputusan penyedia ini. */
export function usePendingOrders() {
  const { convs, role } = useStore();
  return role === "provider" ? convs.filter((c) => c.myRole === "provider" && c.orderReq?.status === "waiting") : [];
}

/** Pesanan masuk: penyedia menerima atau menolak dari akunnya (tidak ada penerimaan otomatis). */
function OrderRequests({ showEmpty = false }: { showEmpty?: boolean }) {
  const { allServices, decideOrder, convSync } = useStore();
  const pending = usePendingOrders();
  const [ask, setAsk] = useState<{ id: string; name: string; accept: boolean } | null>(null);
  if (!pending.length)
    return showEmpty ? (
      <section className="mt-4" aria-label="Pesanan masuk">
        <h2 className="font-semibold">Pesanan masuk</h2>
        <div className="mt-3">
          <Empty icon={<ClipboardList size={22} />} title="Belum ada pesanan masuk">
            Saat peminta menekan Pesan sekarang di layananmu, pesanannya muncul di sini untuk kamu terima atau tolak.
          </Empty>
        </div>
      </section>
    ) : null;
  return (
    <section className="mt-4" aria-label="Pesanan masuk">
      <h2 className="font-semibold flex items-center gap-2">
        Pesanan masuk <span className="pill pill-brand tabular">{pending.length}</span>
      </h2>
      <ul className="grid gap-3 mt-3">
        {pending.map((c) => {
          const svc = allServices.find((x) => x.id === c.serviceId);
          const r = c.orderReq!;
          return (
            <li key={c.id} className="card p-4">
              <div className="flex items-start gap-3">
                <span className="row-ico !bg-[var(--brand-soft)] !text-[var(--brand-ink)] !border-transparent">
                  <ClipboardList size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{svc?.title ?? "Pesanan"}</p>
                  <p className="text-sm muted mt-0.5">
                    {c.otherName} memesan lewat Pesan sekarang · {r.price != null ? `${rupiah(r.price)}${r.unit ? ` / ${r.unit}` : ""}` : "tarif sesuai profil"} · {ago(r.at)}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-3">
                <Link href={`/chat/${c.id}`} className="sq-btn">
                  <MessageCircle size={16} /> Chat
                </Link>
                <button type="button" className="sq-btn" disabled={convSync(c.id) === "sending"} onClick={() => setAsk({ id: c.id, name: c.otherName, accept: false })}>
                  <X size={16} /> Tolak
                </button>
                <button type="button" className="sq-btn sq-primary" disabled={convSync(c.id) === "sending"} onClick={() => setAsk({ id: c.id, name: c.otherName, accept: true })}>
                  <Check size={16} /> Terima
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={!!ask}
        title={ask?.accept ? "Terima pesanan ini?" : "Tolak pesanan ini?"}
        confirmLabel={ask?.accept ? "Terima" : "Tolak"}
        tone={ask?.accept ? "brand" : "danger"}
        onCancel={() => setAsk(null)}
        onConfirm={() => {
          if (ask) decideOrder(ask.id, ask.accept);
          setAsk(null);
        }}
      >
        {ask && <p>{ask.accept ? `${ask.name} langsung diberi tahu dan pekerjaan tercatat Disepakati. Kontak kalian dibuka di chat.` : `${ask.name} diberi tahu bahwa pesanan ditolak. Kalian tetap bisa chat untuk cari jadwal lain.`}</p>}
      </ConfirmDialog>
    </section>
  );
}

/** Daftar broadcast yang cocok. Acc manual: setiap penawaran dikonfirmasi dulu, lalu chat dibuat di server. */
export function InboxList({ inbox, showEmptyOrders = false }: { inbox: ReturnType<typeof useAgentInbox>; showEmptyOrders?: boolean }) {
  const { toast } = useStore();
  const [offer, setOffer] = useState<InboxItem | null>(null);
  const [skip, setSkip] = useState<InboxItem | null>(null);
  const [price, setPrice] = useState("");
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { data, error } = inbox;

  const openOffer = (x: InboxItem) => {
    setOffer(x);
    setPrice(x.draft.price ? String(x.draft.price) : "");
    setWhen(x.draft.when ?? "");
    setNote("");
    setErr(null);
  };
  const respond = async (x: InboxItem, b: Record<string, unknown>) => {
    const r = await fetch(`/api/needs/${x.id}/respond`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
    const out = (await r.json().catch(() => ({}))) as { error?: string };
    return r.ok ? null : (out.error ?? "Gagal. Coba lagi.");
  };

  if (!data)
    return (
      <>
        <OrderRequests showEmpty={showEmptyOrders} />
        <p className="text-sm muted mt-4">{error ? "Inbox tidak bisa dimuat. Periksa koneksi." : "Memuat kebutuhan masuk…"}</p>
      </>
    );
  return (
    <>
    <OrderRequests showEmpty={showEmptyOrders} />
    <section className="mt-6" aria-label="Kebutuhan masuk">
      <h2 className="font-semibold flex items-center gap-2">
        Kebutuhan dari agen {data.items.length > 0 && <span className="pill pill-brand tabular">{data.items.length}</span>}
      </h2>
      {data.items.length ? (
        <ul className="grid gap-3 mt-3">
          {data.items.map((x) => (
            <li key={x.id} className="card p-4">
              <div className="flex items-start gap-3">
                <span className="row-ico">{x.category ? <CatIcon code={x.category} size={16} /> : <Bot size={16} />}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{x.title}</p>
                  {x.body !== x.title && <p className="text-sm muted mt-0.5 line-clamp-2">{x.body}</p>}
                  <p className="text-xs muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span>{x.requesterName}</span>
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {areaLabel(x.area)} · {String(x.distanceKm).replace(".", ",")} km
                    </span>
                    {x.budget != null && (
                      <span className="flex items-center gap-1">
                        <Wallet size={12} /> {rupiah(x.budget)}
                      </span>
                    )}
                    <span>
                      Ditemukan {ago(x.foundAt)} · {x.runTitle}
                    </span>
                  </p>
                </div>
                <span className="pill tabular" title="Skor kecocokan">
                  {x.score}%
                </span>
              </div>
              <ul className="mt-3 grid gap-1 text-sm">
                {x.reasons.map((r) => (
                  <li key={r} className="flex items-start gap-2">
                    <Check size={14} className="mt-0.5 shrink-0 text-[var(--success)]" /> {r}
                  </li>
                ))}
              </ul>
              <div className="flex justify-end gap-2 mt-3">
                <button type="button" className="sq-btn" onClick={() => setSkip(x)}>
                  <X size={16} /> Lewati
                </button>
                <button type="button" className="sq-btn sq-primary" onClick={() => openOffer(x)}>
                  <Check size={16} /> Terima & tawarkan
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-3">
          <Empty icon={<Bot size={22} />} title={!data.runs.length ? "Belum ada jadwal agen" : !data.activeNow ? "Agen sedang tidak mencari" : "Belum ada kebutuhan yang cocok"}>
            {!data.runs.length ? "Jadwalkan agen di atas: pilih pekerjaan, jam mulai, dan berapa lama agen mencari." : !data.activeNow ? "Kebutuhan baru masuk ke sini saat sesi agenmu berjalan. Tekan Mulai sekarang di jadwal untuk langsung mencari." : "Agen sedang memeriksa broadcast peminta. Yang cocok muncul di sini."}
          </Empty>
        </div>
      )}

      <ConfirmDialog
        open={!!offer}
        title="Kirim penawaran?"
        confirmLabel="Kirim penawaran"
        onCancel={() => setOffer(null)}
        onConfirm={async () => {
          if (!offer) return;
          const p = Number(price);
          if (!(p >= 1000 && p <= 50_000_000)) return setErr("Harga Rp1.000–Rp50.000.000.");
          const e = await respond(offer, { action: "offer", price: p, when: when.trim() || null, note: note.trim() || null });
          if (e) return setErr(e);
          inbox.drop(offer.id);
          setOffer(null);
          toast(`Penawaran terkirim ke ${offer.requesterName}. Lanjutkan di Chat.`);
        }}
      >
        {offer && (
          <div className="grid gap-3">
            <p>
              Penawaranmu untuk <b>{offer.title}</b> dikirim ke {offer.requesterName} dan percakapan baru dibuka di Chat.
            </p>
            <Field label={`Harga (Rp${offer.draft.unit ? ` / ${offer.draft.unit}` : ""})`}>
              <input className="field tabular" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 8))} />
            </Field>
            <Field label="Waktu (opsional)">
              <input className="field" value={when} maxLength={60} onChange={(e) => setWhen(e.target.value)} placeholder="mis. Sabtu 08.00" />
            </Field>
            <Field label="Pesan (opsional)">
              <input className="field" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder="Halo kak, saya bisa bantu…" />
            </Field>
            {err && <p className="field-err">{err}</p>}
          </div>
        )}
      </ConfirmDialog>
      <ConfirmDialog
        open={!!skip}
        title="Lewati kebutuhan ini?"
        confirmLabel="Lewati"
        tone="danger"
        onCancel={() => setSkip(null)}
        onConfirm={async () => {
          if (!skip) return;
          const e = await respond(skip, { action: "skip" });
          if (e) toast(e);
          else inbox.drop(skip.id);
          setSkip(null);
        }}
      >
        {skip && <p>&ldquo;{skip.title}&rdquo; dari {skip.requesterName} tidak akan muncul lagi di inbox-mu.</p>}
      </ConfirmDialog>
    </section>
    </>
  );
}

/** Banner ringkas inbox agen untuk penyedia yang login (Beranda). */
export function AgentInboxPromo({ className = "" }: { className?: string }) {
  const { role } = useStore();
  const inbox = useAgentInbox();
  const orders = usePendingOrders().length;
  if (role !== "provider" || !inbox.enabled) return null;
  const n = inbox.data?.items.length ?? 0;
  if (orders)
    return (
      <Link href="/inbox" className={`promo ${className}`}>
        <span className="promo-3d" aria-hidden>
          <ClipboardList size={22} className="text-[var(--brand-ink)]" />
        </span>
        <span className="flex-1 min-w-0">
          <b className="row-title">{orders} pesanan menunggu konfirmasimu</b>
          <span className="row-sub">{n ? `Plus ${n} kebutuhan cocok dari agenmu. ` : ""}Buka Inbox untuk menerima atau menolak.</span>
        </span>
        <ArrowRight size={18} className="muted" />
      </Link>
    );
  return (
    <Link href="/inbox" className={`promo ${className}`}>
      <span className="promo-3d" aria-hidden>
        <Bot size={22} className="text-[var(--brand-ink)]" />
      </span>
      <span className="flex-1 min-w-0">
        <b className="row-title">{n ? `${n} kebutuhan cocok masuk dari agenmu` : "Agen pencari kerja"}</b>
        <span className="row-sub">{n ? "Buka Inbox untuk menerima atau melewatinya." : !inbox.data?.runs.length ? "Jadwalkan agen di Agenda kerja supaya mulai mencari." : inbox.data.activeNow ? "Agen sedang mencari broadcast peminta." : "Agen mencari sesuai jadwalmu di Agenda kerja."}</span>
      </span>
      <ArrowRight size={18} className="muted" />
    </Link>
  );
}
