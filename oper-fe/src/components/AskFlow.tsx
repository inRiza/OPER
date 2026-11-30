"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, CircleCheck, MessageCircle, MessageSquareText, Send } from "lucide-react";
import { rupiah, type LatLng } from "@oper/be/domain";
import { provider, type Service } from "@oper/be/seed";
import { Answer } from "@/components/AssistantPanel";
import { Meta, cleanTitle } from "@/components/ui";
import { useStore, type Quote } from "@/lib/store";

export type Hit = { n: number; service: Service; km: number; loc: LatLng };
/** Agen menanyakan ke beberapa penyedia lalu menunggu konfirmasi pengguna. */
export type AskTurnData = { id: string; role: "ask"; from: string; at: number; question: string; items: { n: number; serviceId: string; convId: string }[]; pending: number | null; chosen: number | null };

const MAX_ASK = 3;
const quoteText = (q: Quote) => [q.price != null ? rupiah(q.price) : "tarif menyusul", q.unit, q.when].filter(Boolean).join(", ");

/** Gelembung pesan dari Agen Cari (kiri, dengan avatar). */
export function AgentMsg({ meta, children }: { meta?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="msg-row in fade-in">
      <span className="msg-avatar" aria-hidden="true">
        <MessageSquareText size={15} />
      </span>
      <div className="msg-col">
        <div className="msg-meta">
          <b>Agen Cari</b>
          {meta}
        </div>
        <div className="msg-bubble">{children}</div>
      </div>
    </div>
  );
}

/** Usulan agen: pertanyaan yang bisa diedit + pilihan penyedia yang akan ditanya. */
export function AskProposal({ hits, initial, onAsk, onHover }: { hits: Hit[]; initial: string; onAsk: (ns: number[], question: string) => void; onHover: (n: number | null) => void }) {
  const [q, setQ] = useState(initial);
  const [picked, setPicked] = useState<number[]>(() => hits.slice(0, MAX_ASK).map((h) => h.n));
  const toggle = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length >= MAX_ASK ? p : [...p, n].sort((a, b) => a - b)));
  return (
    <div className="ask-card fade-in">
      <b className="text-md block">Mau aku tanyakan dulu ke penyedia?</b>
      <p className="text-sm muted mt-1">Aku kirim pertanyaan ini lewat chat Oper, lalu rangkum jawabannya. Kamu tetap yang memutuskan. Maksimal {MAX_ASK} penyedia.</p>
      <ul className="grid gap-2 mt-3">
        {hits.map((h) => {
          const on = picked.includes(h.n);
          return (
            <li key={h.n}>
              <button type="button" className="ask-pick" aria-pressed={on} onClick={() => toggle(h.n)} onMouseEnter={() => onHover(h.n)} onMouseLeave={() => onHover(null)} disabled={!on && picked.length >= MAX_ASK}>
                <span className="ask-check">{on && <Check size={12} strokeWidth={3} />}</span>
                <span className="cite !m-0">{h.n}</span>
                <span className="min-w-0 flex-1 truncate">
                  <Meta items={[<b key="n">{provider(h.service.providerId).name}</b>, <span key="t" className="muted">{cleanTitle(h.service.title)}</span>]} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <label className="block mt-3">
        <span className="field-label">Pertanyaan</span>
        <textarea className="field !min-h-24" value={q} onChange={(e) => setQ(e.target.value)} maxLength={400} />
      </label>
      <button className="cta cta-sm mt-3" disabled={!picked.length || !q.trim()} onClick={() => onAsk(picked, q.trim())}>
        <Send size={16} />
        <span>Tanyakan ke {picked.length} penyedia</span>
      </button>
    </div>
  );
}

/** Status balasan tiap penyedia, rangkuman agen, lalu menunggu konfirmasi pilihan. */
export function AskTurn({ ask, hits, active, onHover, onPick, onCancel, onConfirm }: { ask: AskTurnData; hits: Hit[]; active: number | null; onHover: (n: number | null) => void; onPick: (n: number) => void; onCancel: () => void; onConfirm: (n: number, quoteId: string) => void }) {
  const { allConvs } = useStore();
  const rows = ask.items.map((it) => {
    const c = allConvs.find((x) => x.id === it.convId);
    const svc = hits.find((h) => h.n === it.n)?.service;
    const reply = c?.messages.filter((m) => m.from === "them" && m.kind === "text" && m.at >= ask.at).at(-1);
    const quote = c?.quotes.filter((x) => x.from === "them" && x.at >= ask.at).at(-1);
    return { ...it, conv: c, svc, name: svc ? provider(svc.providerId).name : "Penyedia", reply, quote };
  });
  const answered = rows.filter((r) => r.quote);
  const all = answered.length === rows.length;
  const chosen = rows.find((r) => r.n === ask.chosen);
  const pending = rows.find((r) => r.n === ask.pending);

  const summary = (() => {
    if (!all) return null;
    const today = answered.filter((r) => r.quote!.when?.startsWith("Hari ini"));
    const pool = today.length ? today : answered;
    const best = [...pool].filter((r) => r.quote!.price != null).sort((a, b) => a.quote!.price! - b.quote!.price!)[0] ?? pool[0];
    const lines = [`Semua ${rows.length} penyedia sudah membalas. Ringkasnya:`];
    for (const r of rows) lines.push(`- **${r.name}** [${r.n}]: ${quoteText(r.quote!)}${r.quote!.note ? ` (${r.quote!.note})` : ""}.`);
    const why = today.includes(best) ? (today.length > 1 ? "bisa hari ini dengan total paling hemat" : "satu-satunya yang bisa hari ini") : "total paling hemat";
    lines.push(`Saranku [${best.n}]: ${why}. Mau ambil yang mana?`);
    return { text: lines.join("\n"), best: best.n };
  })();

  const cites = useMemo(() => {
    const out: Service[] = [];
    for (const h of hits) out[h.n - 1] = h.service;
    return out;
  }, [hits]);

  return (
    <AgentMsg
      meta={
        <>
          {!all && <span className="pill">Menunggu balasan {answered.length}/{rows.length}</span>}
          {all && !chosen && <span className="pill pill-warning">Menunggu konfirmasimu</span>}
          {chosen && <span className="pill pill-success">Disepakati</span>}
        </>
      }
    >
      <p className="text-base">Aku sudah menanyakan ke {rows.length} penyedia:</p>
      <blockquote className="ask-quote">{ask.question}</blockquote>

      <ol className="grid gap-2">
        {rows.map((r) => (
          <li key={r.n} className="ask-row" data-on={active === r.n} data-chosen={ask.chosen === r.n || undefined} data-dim={(ask.chosen != null && ask.chosen !== r.n) || undefined} onMouseEnter={() => onHover(r.n)} onMouseLeave={() => onHover(null)}>
            <div className="flex items-center gap-2">
              <span className="cite !m-0">{r.n}</span>
              <b className="text-sm flex-1 truncate">{r.name}</b>
              {r.quote ? <span className="text-xs muted">membalas</span> : r.reply ? <span className="text-xs muted">mengirim penawaran…</span> : <span className="ask-wait">menunggu<span className="dots"><i /><i /><i /></span></span>}
            </div>
            {r.reply && <p className="text-sm mt-2">{r.reply.text}</p>}
            {r.quote && (
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="pill pill-brand">{quoteText(r.quote)}</span>
                {r.conv && (
                  <Link href={`/chat/${r.conv.id}`} className="link !text-sm">
                    <MessageCircle size={14} /> Buka chat
                  </Link>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      {summary && (
        <div className="ai-a">
          <Answer text={summary.text} cites={cites} onCite={(n) => onHover(n)} active={active} />
        </div>
      )}

      {all && !chosen && !pending && (
        <div className="flex flex-wrap gap-2">
          {rows.map((r) => (
            <button key={r.n} className={r.n === summary?.best ? "cta cta-sm" : "btn btn-sm"} onClick={() => onPick(r.n)} disabled={r.quote?.status !== "sent"}>
              <span>
                Ambil [{r.n}] {r.name}
              </span>
            </button>
          ))}
        </div>
      )}

      {pending && pending.quote && !chosen && (
        <div className="ask-confirm fade-in">
          <p className="text-base">
            Konfirmasi: ambil <b>{pending.name}</b>, {quoteText(pending.quote)}?
          </p>
          <p className="text-sm muted mt-1">Penawarannya akan diterima dan tercatat sebagai pekerjaan. {rows.length > 1 ? "Penyedia lain akan diberi tahu bahwa kamu memilih yang lain." : ""}</p>
          <div className="flex gap-2 mt-3">
            <button className="btn btn-sm" onClick={onCancel}>
              Batal
            </button>
            <button className="cta cta-sm" onClick={() => onConfirm(pending.n, pending.quote!.id)}>
              <Check size={16} />
              <span>Ya, ambil</span>
            </button>
          </div>
        </div>
      )}

      {chosen && (
        <div className="notice notice-safe">
          <CircleCheck size={16} className="flex-none mt-0.5" />
          <span>
            Tercatat: <b>Disepakati</b> dengan {chosen.name}
            {chosen.quote ? ` (${quoteText(chosen.quote)})` : ""}. {rows.length > 1 ? "Penyedia lain sudah diberi tahu. " : ""}
            {chosen.conv && (
              <Link href={`/chat/${chosen.conv.id}`} className="underline font-semibold">
                Lanjutkan di chat
              </Link>
            )}
          </span>
        </div>
      )}
    </AgentMsg>
  );
}
