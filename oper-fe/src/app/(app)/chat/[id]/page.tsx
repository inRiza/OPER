"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, BadgeCheck, Check, ClipboardList, HandCoins, Info, ShieldAlert, ThumbsDown, ThumbsUp } from "lucide-react";
import { rupiah } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import type { NeedCard } from "@oper/agent/parse";
import { parseNeed } from "@oper/agent/parse";
import { NeedCardView } from "@/components/NeedCard";
import { Avatar, BackLink, EngineChip, Field, Meta, Sheet, Unknown } from "@/components/ui";
import { useStore, type Conversation, type Quote } from "@/lib/store";

const fmtTime = (t: number) => new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

function QuoteCardView({ q, conv, onDecide }: { q: Quote; conv: Conversation; onDecide: (ok: boolean) => void }) {
  const side = q.from === "me" ? "out" : "in";
  const canDecide = q.status === "sent" && conv.myRole === "requester" && q.from === "them";
  return (
    <div className={`kcard kcard-quote ${side} ${q.status === "superseded" || q.status === "declined" ? "opacity-60" : ""}`}>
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
        {canDecide && (
          <div className="grid grid-cols-[auto_1fr] gap-2 mt-2">
            <button className="btn btn-sm" onClick={() => onDecide(false)}>
              Tolak
            </button>
            <button className="cta cta-sm !w-full" onClick={() => onDecide(true)}>
              <Check size={16} />
              <span>Terima penawaran</span>
            </button>
          </div>
        )}
        {q.status === "sent" && !canDecide && <div className="text-sm muted mt-1">Menunggu jawaban {conv.myRole === "provider" ? "peminta" : "kamu"}…</div>}
      </div>
    </div>
  );
}

const STEPS = ["Disepakati", "Dikerjakan", "Selesai", "Dikonfirmasi"];

function JobHero({ c }: { c: Conversation }) {
  const { moveJob, giveFeedback } = useStore();
  if (!c.job || c.job.status === "cancelled") return null;
  const idx = c.job.status === "agreed" ? 0 : c.job.status === "in_progress" ? 1 : c.feedback ? 3 : 2;
  const pct = [18, 52, 82, 100][idx];
  const isProvider = c.myRole === "provider";
  return (
    <motion.div className="job-hero mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="flex items-center gap-2">
        <p className="eyebrow">
          <span className="live-dot" /> Pekerjaan tercatat
        </p>
        <span className="ml-auto text-xs muted tabular">{new Date(c.job.agreedAt).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
      </div>
      <div className="proc-track mt-3" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i < idx || idx === 3 ? "done" : i === idx ? "current" : "next"}>
            <span>{i < idx || idx === 3 ? <Check size={12} strokeWidth={2.5} /> : i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
      <div className="mt-4 grid gap-2">
        {c.job.status === "agreed" && (
          <button className={isProvider ? "cta cta-sm !w-full" : "btn btn-sm btn-block"} onClick={() => moveJob(c.id, "in_progress")}>
            {isProvider ? "Mulai kerjakan" : "🧪 Simulasikan: penyedia mulai"}
          </button>
        )}
        {c.job.status === "in_progress" && (
          <button className={isProvider ? "cta cta-sm !w-full" : "btn btn-sm btn-block"} onClick={() => moveJob(c.id, "done")}>
            {isProvider ? "Tandai selesai" : "🧪 Simulasikan: penyedia selesai"}
          </button>
        )}
        {c.job.status === "done" && !c.feedback && !isProvider && <Feedback onDone={(f, r) => giveFeedback(c.id, f, r)} />}
        {c.job.status === "done" && c.feedback && (
          <div className="notice notice-safe">
            <BadgeCheck size={16} className="flex-none" />
            <span>
              Terima kasih! Konfirmasi tercatat{c.feedback.recommend ? " dan menambah rekomendasi penyedia" : ""}. Publik hanya melihat agregat.
            </span>
          </div>
        )}
        {c.job.status === "done" && isProvider && !c.feedback && <div className="text-sm muted">Menunggu konfirmasi peminta.</div>}
      </div>
    </motion.div>
  );
}

function Feedback({ onDone }: { onDone: (fulfilled: boolean, recommend: boolean) => void }) {
  const [ok, setOk] = useState<boolean | null>(null);
  return (
    <div className="panel p-3">
      <b className="text-base block">{ok === null ? "Selesai sesuai kesepakatan?" : "Akan merekomendasikan ke tetangga?"}</b>
      <div className="grid grid-cols-2 gap-2 mt-2">
        <button className="btn btn-sm" onClick={() => (ok === null ? setOk(false) : onDone(ok, false))}>
          <ThumbsDown size={14} /> {ok === null ? "Belum" : "Tidak"}
        </button>
        <button className="btn btn-sm btn-soft" onClick={() => (ok === null ? setOk(true) : onDone(ok, true))}>
          <ThumbsUp size={14} /> Ya
        </button>
      </div>
    </div>
  );
}

export default function ChatRoom() {
  const { id } = useParams<{ id: string }>();
  const reduce = useReducedMotion();
  const { allConvs, allServices, sendText, sendNeedCard, acceptQuote, myQuote, setView, model, ready, persona } = useStore();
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

  if (!ready) return <div className="skeleton h-40 mt-6" />;
  if (!c)
    return (
      <div className="page page-narrow">
        <BackLink href="/chat" />
        <p className="muted text-base">Percakapan tidak ditemukan.</p>
      </div>
    );

  const svc = allServices.find((s) => s.id === c.serviceId);
  const p = c.otherProviderId ? provider(c.otherProviderId) : null;
  const risky = /transfer dulu|tf dulu|bayar di ?muka|no\.? ?rek|rekening|dp full/i;

  return (
    <div className="page chat-room">
      <div className="wa-panel">
      <div className="chat-head wa-head">
        <BackLink href="/chat" />
        <Avatar name={c.otherName} size={36} />
        <div className="min-w-0 flex-1">
          <b className="block truncate text-md">{c.otherName}</b>
          <span className="text-xs muted flex items-center gap-1">
            {p?.verified && <BadgeCheck size={12} className="text-[var(--success)]" />}
            {c.myRole === "requester" ? (p ? <Meta items={[`${p.completed} pekerjaan selesai`, `balas ±${p.replyMin ?? "?"} mnt`]} /> : "Penyedia") : "Peminta, dari papan Sekitar"}
          </span>
        </div>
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
                  return q ? <QuoteCardView q={q} conv={c} onDecide={(ok) => acceptQuote(c.id, q.id, ok)} /> : null;
                })()
              ) : (
                <div className={`bubble ${side}`}>
                  {m.text}
                  <time>{fmtTime(m.at)}</time>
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
                {m.from === "them" && m.kind === "text" && risky.test(m.text ?? "") && (
                  <div className="notice notice-warn mt-1 max-w-[82%]">
                    <ShieldAlert size={15} className="flex-none" /> Hati-hati: jangan transfer penuh di muka ke penyedia tanpa rekam jejak.
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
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
  const [raw, setRaw] = useState("");
  const [card, setCard] = useState<NeedCard | null>(null);
  const [mode, setMode] = useState<"ai" | "rules" | null>(null);
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setRaw(initial);
      setCard(null);
      setMode(null);
    }
  }
  const tidy = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/need-card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: raw, model }) });
      const d = await r.json();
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
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPrice(defaultPrice ? String(defaultPrice) : "");
      setWhen(defaultWhen ?? "");
      setNote("");
    }
  }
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
