"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, BadgeCheck, Check, ChevronDown, ClipboardList, Flag, HandCoins, Info, MessageCircle, ShieldAlert, ShieldCheck, Star, UserRound, Wallet } from "lucide-react";
import { rupiah } from "@oper/be/domain";
import { provider, type Service } from "@oper/be/seed";
import type { NeedCard } from "@oper/be/agent/parse";
import { parseNeed } from "@oper/be/agent/parse";
import { NeedCardView } from "@/components/NeedCard";
import { Avatar, BackLink, EngineChip, Field, Meta, Sheet, Unknown } from "@/components/ui";
import { contactOpen, demoPhone, maskContacts } from "@/lib/contact";
import { useStore, type Conversation, type PayMethod, type Quote } from "@/lib/store";

/** Rambu keamanan berbasis aturan (bukan AI). Teks pihak lain hanya dibaca sebagai data. */
function safetyFlags(text: string, agreed: boolean) {
  const out: { reason: string; text: string }[] = [];
  if (/transfer dulu|tf dulu|bayar di ?muka|no\.? ?rek|rekening|dp full|dp dulu/i.test(text))
    out.push({ reason: "minta transfer di muka", text: "Hati-hati: jangan transfer penuh di muka sebelum ada kesepakatan di Oper." });
  if (!agreed && /(lanjut|pindah|chat|hubungi|kontak)\s*(di|ke|via|lewat)?\s*(wa|whatsapp|telegram|ig|instagram|dm)\b/i.test(text))
    out.push({ reason: "ajak pindah kanal sebelum sepakat", text: "Ajakan pindah ke aplikasi lain sebelum sepakat. Di luar Oper, kesepakatan dan pembayaranmu tidak tercatat." });
  return out;
}

/** Tarif per satuan di penawaran > 2× tarif mulai di profil penyedia itu sendiri. */
function overpriced(q: Quote, svc: Service | undefined) {
  if (!svc || q.price == null) return false;
  const m = q.unit?.match(/^(\d+(?:[.,]\d+)?)\s*(\S+)/);
  const qty = m ? parseFloat(m[1].replace(",", ".")) : 1;
  const unit = m ? m[2] : q.unit;
  const base = svc.packages.filter((p) => p.priceMin != null && (!unit || !p.unit || p.unit === unit)).map((p) => p.priceMin!);
  return base.length > 0 && q.price / Math.max(1, qty) > 2 * Math.min(...base);
}

const fmtTime = (t: number) => new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

function QuoteCardView({ q, conv, svc, onDecide }: { q: Quote; conv: Conversation; svc?: Service; onDecide: (ok: boolean) => void }) {
  const { report, withdrawQuote, needs, convSync } = useStore();
  const [clicked, setClicked] = useState<boolean | null>(null);
  const busy = clicked != null && convSync(conv.id) === "sending";
  const taken = q.status === "sent" && !!conv.needId && !conv.job && needs.find((n) => n.id === conv.needId)?.status === "answered";
  const side = q.from === "me" ? "out" : "in";
  const canDecide = q.status === "sent" && conv.myRole === "requester" && q.from === "them" && !taken;
  const canWithdraw = q.status === "sent" && q.from === "me" && conv.myRole === "provider";
  const pricey = q.from === "them" && q.status === "sent" && overpriced(q, svc);
  return (
    <div className={`kcard kcard-quote ${side} ${q.status === "superseded" || q.status === "declined" || q.status === "withdrawn" ? "opacity-60" : ""}`}>
      <div className="kcard-head">
        <HandCoins size={14} /> Kartu penawaran
        <span className="ml-auto">
          {q.status === "accepted" && (
            <span className="stamp">
              <Check size={12} strokeWidth={2.5} /> Diterima
            </span>
          )}
          {q.status === "declined" && <span className="pill pill-danger">Ditolak</span>}
          {q.status === "superseded" && <span className="pill">Diganti</span>}
          {q.status === "withdrawn" && <span className="pill">Ditarik</span>}
        </span>
      </div>
      <div className="kcard-body">
        <div className="big-price">{q.price != null ? rupiah(q.price) : <Unknown>Tarif belum diisi</Unknown>}</div>
        {q.unit && <div className="text-sm muted -mt-1">untuk {q.unit}</div>}
        <div className="perforation" />
        <div className="kv">
          <span>Waktu</span>
          {q.when ? <b>{q.when}</b> : <Unknown />}
        </div>
        <div className="kv">
          <span>Catatan</span>
          {q.note ? <b>{q.note}</b> : <Unknown>Tidak ada</Unknown>}
        </div>
        {pricey && (
          <div className="notice notice-warn">
            <ShieldAlert size={15} className="flex-none" />
            <span>
              Tarif ini lebih dari 2× tarif mulai di profil penyedia. Tanyakan rinciannya dulu.{" "}
              <button className="link !text-sm" onClick={() => report(conv.id, "tarif jauh di atas profil")}>
                <Flag size={12} /> Laporkan
              </button>
            </span>
          </div>
        )}
        {canDecide && conv.otherProviderId && (
          <Link href={`/p/${conv.otherProviderId}`} className="link text-sm mt-1">
            <UserRound size={14} /> Lihat profil, hasil kerja &amp; ulasan dulu
          </Link>
        )}
        {canDecide && (
          <div className="grid grid-cols-[auto_1fr] gap-2 mt-2">
            <button className="btn btn-sm" disabled={busy} onClick={() => (setClicked(false), onDecide(false))}>
              {busy && clicked === false ? <Spinner /> : null} Tolak
            </button>
            <button className="cta cta-sm !w-full" disabled={busy} onClick={() => (setClicked(true), onDecide(true))}>
              {busy && clicked ? <Spinner /> : <Check size={16} />}
              <span>{busy && clicked ? "Memproses…" : "Terima penawaran"}</span>
            </button>
          </div>
        )}
        {taken && <div className="text-sm muted mt-1">Kebutuhan ini sudah disepakati dengan penyedia lain, jadi penawaran ini tidak bisa diterima lagi.</div>}
        {q.status === "sent" && !canDecide && !taken && <div className="text-sm muted mt-1">Menunggu jawaban {conv.myRole === "provider" ? "peminta" : "kamu"}…</div>}
        {canWithdraw && (
          <button className="link !text-sm" onClick={() => withdrawQuote(conv.id, q.id)}>
            Tarik penawaran
          </button>
        )}
      </div>
    </div>
  );
}

const STEPS = ["Disepakati", "Dibayar", "Dikerjakan", "Selesai", "Dikonfirmasi"];
const TAGS = ["Tepat waktu", "Harga sesuai", "Ramah", "Rapi"];

/** Status pekerjaan per percakapan yang sudah dilihat (panel boleh diciutkan). Bertahan selama tab terbuka. */
const seenJob = new Map<string, string>();
const AUTO_FOLD_MS = 6000;

function JobHero({ c }: { c: Conversation }) {
  const { moveJob, payJob, receivePay, confirmJob, cancelJob, report, convSync } = useStore();
  const busy = convSync(c.id) === "sending";
  const [paying, setPaying] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reporting, setReporting] = useState(false);
  // Panel terbuka saat status berubah, lalu menciut sendiri setelah sempat dibaca.
  const jk = c.job ? [c.job.status, c.job.pay?.status ?? "", c.job.confirmedAt ? 1 : 0, c.job.reportedAt ? 1 : 0].join("|") : "";
  const [open, setOpen] = useState(() => seenJob.get(c.id) !== jk);
  const [pinned, setPinned] = useState(false);
  const [hover, setHover] = useState(false);
  const [lastKey, setLastKey] = useState(jk);
  if (lastKey !== jk) {
    setLastKey(jk);
    if (seenJob.get(c.id) !== jk) {
      setOpen(true);
      setPinned(false);
    }
  }
  const hold = pinned || hover || busy || paying || reviewing || cancelling || reporting;
  useEffect(() => {
    if (!open || hold || !jk) return;
    const t = setTimeout(() => {
      seenJob.set(c.id, jk);
      setOpen(false);
    }, AUTO_FOLD_MS);
    return () => clearTimeout(t);
  }, [open, hold, jk, c.id]);
  const toggle = () => {
    seenJob.set(c.id, jk);
    setPinned(!open);
    setOpen(!open);
  };
  if (!c.job) return null;
  if (c.job.status === "cancelled")
    return (
      <div className="notice notice-info mt-3">
        <Info size={15} className="flex-none" />
        <span>Pekerjaan ini dibatalkan sebelum dimulai.{c.job.pay?.status === "refunded" ? " 🧪 Dana sandbox sudah dikembalikan ke peminta." : ""} Chat tetap bisa dipakai.</span>
      </div>
    );
  const j = c.job;
  const isProvider = c.myRole === "provider";
  const paid = !!j.pay;
  const confirmed = !!j.confirmedAt;
  const idx = confirmed ? 5 : j.status === "done" ? 3 : j.status === "in_progress" ? 2 : paid ? 2 : 1;
  const amount = j.pay?.amount ?? c.quotes.find((q) => q.status === "accepted")?.price ?? c.orderReq?.price ?? null;
  const payText = !j.pay
    ? "Belum dibayar"
    : j.pay.method === "oper"
      ? j.reportedAt && j.pay.status === "held"
        ? "Lewat Oper · dana ditahan, ada laporan masalah"
        : j.pay.status === "released"
        ? "Lewat Oper · dana dilepas ke penyedia"
        : "Lewat Oper · dana ditahan sampai dikonfirmasi"
      : j.pay.status === "received"
        ? "Bayar langsung · penyedia sudah terima"
        : "Bayar langsung · menunggu penyedia konfirmasi";
  const sim = (label: string) => <span className="pill">🧪 {label}</span>;

  let action: React.ReactNode = null;
  if (!isProvider) {
    if (!paid) action = <button className="cta cta-sm !w-full" onClick={() => setPaying(true)}><Wallet size={16} /><span>Bayar{amount != null ? ` ${rupiah(amount)}` : ""}</span></button>;
    else if (j.status === "agreed") action = c.live ? <div className="text-sm muted">Menunggu {c.otherName} mulai mengerjakan.</div> : <button className="btn btn-sm btn-block" onClick={() => moveJob(c.id, "in_progress")}>🧪 Simulasikan: penyedia mulai</button>;
    else if (j.status === "in_progress") action = c.live ? <div className="text-sm muted">{c.otherName} sedang mengerjakan. Konfirmasi muncul setelah ditandai selesai.</div> : <button className="btn btn-sm btn-block" onClick={() => moveJob(c.id, "done")}>🧪 Simulasikan: penyedia selesai</button>;
    else if (j.status === "done" && !confirmed) action = <button className="cta cta-sm !w-full" onClick={() => setReviewing(true)}><BadgeCheck size={16} /><span>Konfirmasi selesai &amp; beri ulasan</span></button>;
  } else {
    const note = !paid && j.status !== "done" ? <div className="text-sm muted">Belum dibayar. Kamu boleh mulai kalau sepakat bayar di akhir.</div> : null;
    let main: React.ReactNode = null;
    if (j.pay?.method === "direct" && j.pay.status === "marked_paid") main = <button className="cta cta-sm !w-full" onClick={() => receivePay(c.id)}><HandCoins size={16} /><span>Konfirmasi uang diterima</span></button>;
    else if (j.status === "agreed") main = <button className="cta cta-sm !w-full" onClick={() => moveJob(c.id, "in_progress")}>Mulai kerjakan</button>;
    else if (j.status === "in_progress") main = <button className="cta cta-sm !w-full" onClick={() => moveJob(c.id, "done")}>Tandai selesai</button>;
    else if (j.status === "done" && !confirmed) main = <div className="text-sm muted">Menunggu peminta mengonfirmasi dan memberi ulasan.</div>;
    action = note || main ? <>{note}{main}</> : null;
  }
  const needMe = !j.reportedAt && (isProvider ? (j.pay?.method === "direct" && j.pay.status === "marked_paid") || j.status === "agreed" || j.status === "in_progress" : !paid || (j.status === "done" && !confirmed));
  const stepNow = STEPS[Math.max(0, Math.min(idx, 5) - 1)];

  return (
    <motion.div
      className="job-hero job-panel mt-3"
      data-open={open || undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onPointerEnter={() => open && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => open && setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
    >
      <button type="button" className="job-head" aria-expanded={open} onClick={toggle}>
        <span className="eyebrow">
          <span className="live-dot" /> Pekerjaan tercatat
        </span>
        {open ? (
          <span className="ml-auto text-xs muted tabular">{new Date(j.agreedAt).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        ) : (
          <span className="job-mini ml-auto">
            <span className="job-dots" aria-hidden>
              {STEPS.map((s, i) => <i key={s} data-on={i < idx || undefined} />)}
            </span>
            <span className="text-sm truncate">
              <b>{stepNow}</b>
              {amount != null && <span className="muted"> · {rupiah(amount)}</span>}
            </span>
            {needMe && <span className="job-need">Perlu tindakanmu</span>}
          </span>
        )}
        <ChevronDown size={16} className="job-chev flex-none" aria-hidden />
        <span className="sr-only">{open ? "Ciutkan" : "Buka"} detail pekerjaan</span>
      </button>
      <AnimatePresence initial={false}>
      {open && (
      <motion.div key="body" className="job-body" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}>
      <ol className="steps steps-5 mt-3">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < idx ? "done" : i === idx ? "current" : "next"}>
            <span>{i < idx ? <Check size={12} strokeWidth={2.5} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <div className="pay-row mt-3">
        <Wallet size={15} className="flex-none" />
        <span className="flex-1 min-w-0">
          <b>{amount != null ? rupiah(amount) : "Tarif belum diisi"}</b> <span className="muted">· {payText}</span>
        </span>
        {j.pay?.method === "oper" && sim("Sandbox")}
      </div>
      {contactOpen(j) && <ContactCard c={c} />}
      {action && !j.reportedAt && (
        <div className="mt-3 grid gap-2" aria-busy={busy} data-busy={busy || undefined}>
          {action}
        </div>
      )}
      {busy && c.live && (
        <div className="sync-note">
          <Spinner /> Menyimpan ke server…
        </div>
      )}
      {j.reportedAt && !confirmed && (
        <div className="notice notice-warn mt-3">
          <Flag size={15} className="flex-none" />
          <span>Ada laporan masalah. Status dibekukan sampai tim Oper meninjau.</span>
        </div>
      )}
      {!confirmed && !j.reportedAt && (
        <div className="job-links">
          {j.status === "agreed" && (
            <button className="link !text-sm" onClick={() => setCancelling(true)}>
              Batalkan pekerjaan
            </button>
          )}
          {!isProvider && (j.status === "in_progress" || j.status === "done") && (
            <button className="link !text-sm" onClick={() => setReporting(true)}>
              <Flag size={13} /> Laporkan masalah
            </button>
          )}
        </div>
      )}
      <ReasonSheet
        open={cancelling}
        title="Batalkan pekerjaan ini?"
        note={j.pay?.method === "oper" ? "Dana sandbox yang ditahan akan dikembalikan ke peminta." : "Pekerjaan belum dimulai, jadi bisa dibatalkan."}
        reasons={isProvider ? ["Jadwal bentrok", "Barang/permintaan di luar kemampuan", "Peminta tidak bisa dihubungi"] : ["Sudah tidak butuh", "Jadwal berubah", "Salah pilih penyedia"]}
        cta="Ya, batalkan"
        onClose={() => setCancelling(false)}
        onSend={(r) => (cancelJob(c.id, r), setCancelling(false))}
      />
      <ReasonSheet
        open={reporting}
        title="Ada masalah dengan pekerjaan ini?"
        note="Laporan dikirim ke tim Oper. Kalau kamu bayar lewat Oper, dana tetap ditahan sampai ditinjau."
        reasons={["Pekerjaan tidak sesuai kesepakatan", "Penyedia tidak datang", "Barang rusak atau hilang", "Minta bayaran tambahan"]}
        cta="Kirim laporan"
        onClose={() => setReporting(false)}
        onSend={(r) => (report(c.id, r, true), setReporting(false))}
      />
      {confirmed && j.review && (
        <div className="notice notice-safe mt-3">
          <BadgeCheck size={16} className="flex-none" />
          <span>
            Selesai dan dikonfirmasi. Ulasan {"★".repeat(j.review.stars)} {isProvider ? `dari ${c.otherName}` : "kamu"} tampil di profil penyedia.
          </span>
        </div>
      )}
      </motion.div>
      )}
      </AnimatePresence>
      <PaySheet open={paying} amount={amount} onClose={() => setPaying(false)} onPay={(m) => (payJob(c.id, m), setPaying(false))} />
      <ReviewSheet open={reviewing} name={c.otherName} onClose={() => setReviewing(false)} onSend={(r) => (confirmJob(c.id, r), setReviewing(false))} />
    </motion.div>
  );
}

function ReasonSheet({ open, title, note, reasons, cta, onClose, onSend }: { open: boolean; title: string; note: string; reasons: string[]; cta: string; onClose: () => void; onSend: (reason: string) => void }) {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} label={title} title={<b className="sheet-title">{title}</b>}>
      <div className="sheet-body grid gap-3">
        <p className="text-sm muted">{note}</p>
        <div className="chips-wrap">
          {reasons.map((r) => (
            <button key={r} className="chip chip-sm" aria-pressed={pick === r} onClick={() => setPick(r)}>
              {r}
            </button>
          ))}
        </div>
        <button className="cta" disabled={!pick} onClick={() => pick && onSend(pick)}>
          {cta}
        </button>
      </div>
    </Sheet>
  );
}

function Spinner() {
  return <span className="spin" aria-hidden="true" />;
}

/** Status sambungan ke server untuk percakapan live. */
function LiveChip({ status }: { status: string }) {
  const label = status === "ok" ? "Tersambung" : status === "loading" ? "Menyambungkan…" : "Offline, mencoba lagi";
  return (
    <span className={`live-chip ${status === "ok" ? "ok" : status === "loading" ? "wait" : "off"}`} title={status === "ok" ? "Pesan tersimpan di server dan terlihat di akun lawan bicara" : "Pesan disimpan di perangkat dan dikirim saat tersambung"}>
      {status === "loading" ? <Spinner /> : <i />}
      {label}
    </span>
  );
}

function ChatSkeleton() {
  return (
    <div className="page chat-room" aria-busy="true" aria-label="Memuat percakapan">
      <div className="wa-panel">
        <div className="chat-head wa-head">
          <span className="skeleton w-9 h-9 rounded-full" />
          <span className="skeleton h-4 w-40" />
        </div>
        <div className="chat-scroll wa-body grid gap-3 content-start pt-4">
          <span className="skeleton h-10 w-2/3" />
          <span className="skeleton h-10 w-1/2 justify-self-end" />
          <span className="skeleton h-16 w-3/4" />
          <p className="text-sm muted text-center">Memuat percakapan…</p>
        </div>
      </div>
    </div>
  );
}

function ContactCard({ c }: { c: Conversation }) {
  const isProvider = c.myRole === "provider";
  const phone = demoPhone(c.otherName);
  return (
    <div className="contact-card mt-3">
      <Avatar name={c.otherName} size={36} />
      <div className="min-w-0 flex-1">
        <b className="block text-sm truncate">{c.otherName}</b>
        <span className="text-sm tabular">{phone}</span>
        <span className="block text-xs muted">{isProvider ? "Alamat jemput sesuai kartu kebutuhan" : "Kontak terbuka karena kalian sudah sepakat"}</span>
      </div>
      <button className="btn btn-sm" disabled title="Nomor contoh untuk demo, tidak terhubung ke WhatsApp">
        <MessageCircle size={15} /> WhatsApp
      </button>
    </div>
  );
}

function PaySheet({ open, amount, onClose, onPay }: { open: boolean; amount: number | null; onClose: () => void; onPay: (m: PayMethod) => void }) {
  return (
    <Sheet open={open} onClose={onClose} label="Bayar" title={<b className="sheet-title">Bayar {amount != null ? rupiah(amount) : ""}</b>}>
      <div className="sheet-body grid gap-3">
        <button className="pay-opt" onClick={() => onPay("direct")}>
          <HandCoins size={20} />
          <span>
            <b>Bayar langsung ke penyedia</b>
            <small>Tunai, transfer, atau QRIS penyedia. Kamu menandai sudah bayar, penyedia mengonfirmasi uang diterima. Keduanya tercatat di chat.</small>
          </span>
        </button>
        <button className="pay-opt" onClick={() => onPay("oper")}>
          <ShieldCheck size={20} />
          <span>
            <b>Bayar lewat Oper <span className="pill">🧪 Sandbox</span></b>
            <small>Dana ditahan Oper dan baru dilepas ke penyedia setelah kamu konfirmasi selesai (otomatis 48 jam kalau tidak ada laporan). Tidak ada uang sungguhan di demo.</small>
          </span>
        </button>
      </div>
    </Sheet>
  );
}

function ReviewSheet({ open, name, onClose, onSend }: { open: boolean; name: string; onClose: () => void; onSend: (r: { stars: number; tags: string[]; comment: string }) => void }) {
  const [stars, setStars] = useState(5);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  return (
    <Sheet open={open} onClose={onClose} label="Konfirmasi dan ulasan" title={<b className="sheet-title">Pekerjaan {name} sudah selesai?</b>}>
      <div className="sheet-body grid gap-3">
        <div className="stars" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={stars === n} aria-label={`${n} bintang`} className={n <= stars ? "on" : ""} onClick={() => setStars(n)}>
              <Star size={30} fill={n <= stars ? "currentColor" : "none"} />
            </button>
          ))}
        </div>
        <div className="chips-wrap">
          {TAGS.map((t) => (
            <button key={t} className="chip chip-sm" aria-pressed={tags.includes(t)} onClick={() => setTags((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))}>
              {t}
            </button>
          ))}
        </div>
        <Field label="Komentar (opsional)">
          <textarea className="field" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Cerita singkat untuk tetangga lain" />
        </Field>
        <button className="cta" onClick={() => onSend({ stars, tags, comment: comment.trim() })}>
          <BadgeCheck size={18} />
          <span>Konfirmasi selesai &amp; kirim ulasan</span>
        </button>
        <p className="footnote">Konfirmasi melepas dana kalau kamu bayar lewat Oper. Ulasan tampil di profil penyedia.</p>
      </div>
    </Sheet>
  );
}

export default function ChatRoom() {
  const { id } = useParams<{ id: string }>();
  const reduce = useReducedMotion();
  const { allConvs, allServices, sendText, sendNeedCard, acceptQuote, myQuote, setView, model, ready, persona, report, liveStatus, msgPending, convSync, decideOrder } = useStore();
  const c = allConvs.find((x) => x.id === id);
  const [text, setText] = useState("");
  const [needOpen, setNeedOpen] = useState(false);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setView(id);
    return () => setView(null);
  }, [id, setView]);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [c?.messages.length, reduce]);

  if (!ready || (!c && liveStatus === "loading")) return <ChatSkeleton />;
  if (!c)
    return (
      <div className="page page-narrow">
        <BackLink href="/chat" />
        <p className="muted text-base">Percakapan tidak ditemukan.</p>
      </div>
    );

  const svc = allServices.find((s) => s.id === c.serviceId);
  const p = c.otherProviderId ? provider(c.otherProviderId) : null;
  const open = !!c.job && c.job.status !== "cancelled" && contactOpen(c.job);
  const anyMasked = !open && c.messages.some((m) => m.kind === "text" && maskContacts(m.text ?? "").masked);

  return (
    <div className="page chat-room">
      <div className="wa-panel">
      <div className="chat-head wa-head">
        <BackLink href="/chat" />
        <Avatar name={c.otherName} size={36} />
        <div className="min-w-0 flex-1">
          {p ? (
            <Link href={`/p/${p.id}`} className="block truncate text-md font-bold hover:underline">{c.otherName}</Link>
          ) : (
            <b className="block truncate text-md">{c.otherName}</b>
          )}
          <span className="text-xs muted flex items-center gap-1">
            {p?.verified && <BadgeCheck size={12} className="text-[var(--success)]" />}
            {c.myRole === "requester" ? (p ? <Meta items={[`${p.completed} pekerjaan selesai`, `balas ±${p.replyMin ?? "?"} mnt`]} /> : "Penyedia") : c.live ? "Peminta" : "Peminta, dari papan Sekitar"}
          </span>
        </div>
        {c.live && <LiveChip status={convSync(c.id) === "error" ? "offline" : liveStatus} />}
      </div>

      <div className="chat-scroll wa-body">
      {svc && (
        <Link href={`/s/${svc.id}`} className="panel mt-3 px-4 py-3 flex items-center gap-3 text-sm">
          <Info size={16} className="muted flex-none" />
          <span className="truncate flex-1">
            <b>{svc.title}</b>
          </span>
          <span className="link">Lihat</span>
        </Link>
      )}

      {c.orderReq?.status === "waiting" && (
        <div className="order-req mt-3">
          <ClipboardList size={18} className="flex-none" />
          <div className="min-w-0 flex-1">
            <b className="block text-sm">{c.myRole === "provider" ? "Pesanan masuk lewat Pesan sekarang" : `Menunggu ${c.otherName} menerima pesanan`}</b>
            <span className="text-sm muted">
              {c.orderReq.price != null ? `${rupiah(c.orderReq.price)}${c.orderReq.unit ? ` / ${c.orderReq.unit}` : ""}` : "Tarif sesuai profil"}
              {c.myRole === "requester" && " · penjual membalas dari akunnya sendiri"}
            </span>
          </div>
          {c.myRole === "provider" ? (
            <div className="flex gap-2 flex-none">
              <button className="btn btn-sm" disabled={convSync(c.id) === "sending"} onClick={() => decideOrder(c.id, false)}>
                Tolak
              </button>
              <button className="cta cta-sm" disabled={convSync(c.id) === "sending"} onClick={() => decideOrder(c.id, true)}>
                {convSync(c.id) === "sending" ? <Spinner /> : <Check size={15} />} Terima
              </button>
            </div>
          ) : (
            <Spinner />
          )}
        </div>
      )}

      <JobHero c={c} />

      <div className="thread flex-1">
        <AnimatePresence initial={false}>
          {c.messages.map((m) => {
            const side = m.from === "me" ? "out" : "in";
            const node =
              m.kind === "system" ? (
                <div className="sys-msg">{m.text}</div>
              ) : m.kind === "need_card" && m.card ? (
                <NeedCardView card={m.card} side={side} />
              ) : m.kind === "quote" ? (
                (() => {
                  const q = c.quotes.find((x) => x.id === m.quoteId);
                  return q ? <QuoteCardView q={q} conv={c} svc={svc} onDecide={(ok) => acceptQuote(c.id, q.id, ok)} /> : null;
                })()
              ) : (
                <div className={`bubble ${side}`} data-pending={(side === "out" && c.live && convSync(c.id) && msgPending(c.id, m.id)) || undefined}>
                  {open ? m.text : maskContacts(m.text ?? "").text}
                  <time>
                    {side === "out" && c.live && convSync(c.id) && msgPending(c.id, m.id) ? (convSync(c.id) === "error" ? "Gagal, mencoba lagi…" : "Mengirim…") : fmtTime(m.at)}
                  </time>
                </div>
              );
            return (
              <motion.div key={m.id} className={`flex flex-col ${m.kind === "system" ? "items-center" : side === "out" ? "items-end" : "items-start"}`} initial={reduce ? false : { opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}>
                {m.kind === "system" ? (
                  node
                ) : (
                  <div className={`chat-line ${side}`}>
                    {side === "in" ? (
                      <Avatar name={c.otherName} size={32} />
                    ) : (
                      <span className="msg-avatar me" aria-hidden="true">
                        {persona.name.slice(0, 1)}
                      </span>
                    )}
                    {node}
                  </div>
                )}
                {m.from === "them" && m.kind === "text" && safetyFlags(m.text ?? "", !!c.job).map((f) => (
                  <div key={f.reason} className="notice notice-warn mt-1 max-w-[82%]">
                    <ShieldAlert size={15} className="flex-none" />
                    <span>
                      {f.text}{" "}
                      <button className="link !text-sm" onClick={() => report(c.id, f.reason)}>
                        <Flag size={12} /> Laporkan
                      </button>
                    </span>
                  </div>
                ))}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {anyMasked && (
          <div className="notice notice-info mt-2">
            <ShieldAlert size={15} className="flex-none" />
            <span>Nomor dan akun medsos di chat disamarkan sampai ada kesepakatan. Setelah itu kontak dibuka untuk kalian berdua.</span>
          </div>
        )}
        {c.job?.status === "agreed" && (
          <div className="notice notice-info mt-2">
            <ShieldAlert size={15} className="flex-none" />
            <span>Panduan keamanan: bertemu di tempat yang jelas, pastikan identitas sesuai profil, dan simpan catatan kesepakatan di chat ini.</span>
          </div>
        )}
        <div ref={end} />
      </div>
      </div>

      <div className="composer wa-compose">
        {c.myRole === "requester" ? (
          <button className="icon-btn icon-btn-lg" onClick={() => setNeedOpen(true)} aria-label="Kirim kartu kebutuhan" title="Kartu kebutuhan">
            <ClipboardList size={18} />
          </button>
        ) : (
          <button className="icon-btn icon-btn-lg" onClick={() => setQuoteOpen(true)} aria-label="Kirim kartu penawaran" title="Kartu penawaran">
            <HandCoins size={18} />
          </button>
        )}
        <textarea
          rows={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (text.trim()) {
                sendText(c.id, text.trim());
                setText("");
              }
            }
          }}
          placeholder="Tulis pesan…"
          aria-label="Pesan"
        />
        <button
          className="send-btn"
          disabled={!text.trim()}
          onClick={() => {
            sendText(c.id, text.trim());
            setText("");
          }}
          aria-label="Kirim"
        >
          <ArrowUp size={18} />
        </button>
      </div>

      </div>

      <NeedSheet open={needOpen} onClose={() => setNeedOpen(false)} initial={text} model={model} onSend={(card) => (sendNeedCard(c.id, card), setText(""), setNeedOpen(false))} />
      <QuoteSheet open={quoteOpen} onClose={() => setQuoteOpen(false)} defaultPrice={c.messages.find((m) => m.card)?.card?.budget ?? null} defaultWhen={c.messages.find((m) => m.card)?.card?.neededText ?? null} onSend={(q) => (myQuote(c.id, q), setQuoteOpen(false))} />
    </div>
  );
}

function NeedSheet({ open, onClose, initial, onSend, model }: { open: boolean; onClose: () => void; initial: string; onSend: (c: NeedCard) => void; model: string }) {
  const { toast } = useStore();
  const [raw, setRaw] = useState("");
  const [card, setCard] = useState<NeedCard | null>(null);
  const [mode, setMode] = useState<"ai" | "rules" | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) {
      setRaw(initial);
      setCard(null);
      setMode(null);
    }
  }, [open, initial]);
  const tidy = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/need-card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: raw, model }) });
      const d = await r.json();
      if (r.status === 503) {
        // Gemini gagal dan fallback aturan mati: tampilkan alasannya.
        toast(d.error ?? "Agen AI belum bisa dipakai. Coba lagi sebentar.");
        return;
      }
      if (d.card) {
        setCard(d.card);
        setMode(d.mode);
      } else {
        setCard(parseNeed(raw));
        setMode("rules");
      }
    } catch {
      setCard(parseNeed(raw));
      setMode("rules");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={onClose} label="Kartu kebutuhan" title={<b className="sheet-title">Kartu kebutuhan</b>}>
      <div className="sheet-body grid gap-3">
        <Field label="Tulis kebutuhanmu dengan bahasa sendiri">
          <textarea className="field" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="mis. angkut lemari sabtu pagi dari sekeloa ke cisitu, budget 100rb" />
        </Field>
        <button className="btn btn-soft" onClick={tidy} disabled={!raw.trim() || busy}>
          {busy ? <span className="thinking-shimmer">Merapikan…</span> : (<><ClipboardList size={16} /> Rapikan jadi kartu</>)}
        </button>
        {card && (
          <div className="fade-in grid gap-3">
            <div className="flex items-center gap-2 text-sm muted">
              Hasil rapikan <EngineChip mode={mode} /> kontak disamarkan sebelum diproses
            </div>
            <NeedCardView card={card} side="out" />
            <button className="cta" onClick={() => onSend(card)}>
              <span>Kirim kartu</span>
            </button>
          </div>
        )}
      </div>
    </Sheet>
  );
}

function QuoteSheet({ open, onClose, onSend, defaultPrice, defaultWhen }: { open: boolean; onClose: () => void; onSend: (q: Pick<Quote, "price" | "unit" | "when" | "note">) => void; defaultPrice: number | null; defaultWhen: string | null }) {
  const [price, setPrice] = useState("");
  const [when, setWhen] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    if (open) {
      setPrice(defaultPrice ? String(defaultPrice) : "");
      setWhen(defaultWhen ?? "");
      setNote("");
    }
  }, [open, defaultPrice, defaultWhen]);
  return (
    <Sheet open={open} onClose={onClose} label="Kartu penawaran" title={<b className="sheet-title">Kartu penawaran</b>}>
      <div className="sheet-body grid gap-3">
        <Field label="Tarif (Rp)">
          <input className="field tabular" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} placeholder="100000" />
        </Field>
        <div className="chips-wrap">
          {[-10000, 10000, 20000].map((d) => (
            <button key={d} className="chip chip-sm" onClick={() => setPrice(String(Math.max(0, Number(price || 0) + d)))}>
              {d > 0 ? "+" : "−"}
              {Math.abs(d) / 1000}rb
            </button>
          ))}
        </div>
        <Field label="Waktu">
          <input className="field" value={when} onChange={(e) => setWhen(e.target.value)} placeholder="Sabtu 08.30" />
        </Field>
        <Field label="Catatan (opsional)">
          <input className="field" value={note} onChange={(e) => setNote(e.target.value)} placeholder="termasuk 1 helper" />
        </Field>
        <button className="cta" disabled={!price} onClick={() => onSend({ price: Number(price), unit: null, when: when || null, note: note || null })}>
          <HandCoins size={18} />
          <span>Kirim penawaran</span>
        </button>
        <p className="footnote">Hanya akun dengan nomor terverifikasi yang bisa mengirim penawaran (🧪 diisi dari data demo).</p>
      </div>
    </Sheet>
  );
}
