"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check, CircleCheck, EyeOff, LoaderCircle, MessageCircle, MessageSquareText, Send } from "lucide-react";
import { stripBudget, withAnswers, type MissingKey } from "@oper/be/agent/parse";
import { rupiah, type CategoryCode, type LatLng } from "@oper/be/domain";
import { provider, type Service } from "@oper/be/seed";
import { Answer } from "@/components/AssistantPanel";
import { CompareTable } from "@/components/CompareTable";
import { EngineChip, Meta, cleanTitle } from "@/components/ui";
import { effectiveTotal, isKnown, offerText, useOffers, type Offer } from "@/lib/offers";
import { useStore, type Quote } from "@/lib/store";

export type Hit = { n: number; service: Service; km: number; loc: LatLng };
export type AskTurnData = { id: string; role: "ask"; from: string; at: number; question: string; items: { n: number; serviceId: string; convId: string }[]; pending: number | null; chosen: number | null };

const MAX_ASK = 3;
const quoteText = (q: Quote) => [q.price != null ? rupiah(q.price) : "tarif menyusul", q.unit, q.when].filter(Boolean).join(", ");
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
type Check = { missing: { key: MissingKey; question: string; options: string[] }[]; clean: string; budgetRemoved: boolean; mode: "ai" | "rules" };

export function AskProposal({ hits, initial, category, onAsk, onHover }: { hits: Hit[]; initial: string; category: CategoryCode | null; onAsk: (ns: number[], question: string) => void; onHover: (n: number | null) => void }) {
  const { model, toast } = useStore();
  const [q, setQ] = useState(() => stripBudget(initial).text);
  const [picked, setPicked] = useState<number[]>(() => hits.slice(0, MAX_ASK).map((h) => h.n));
  const [checking, setChecking] = useState(false);
  // AG-02: pertanyaan kelengkapan untuk peminta, satu per layar.
  const [check, setCheck] = useState<Check | null>(null);
  const [answers, setAnswers] = useState<{ key: MissingKey; answer: string }[]>([]);
  const [draft, setDraft] = useState("");
  const toggle = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length >= MAX_ASK ? p : [...p, n].sort((a, b) => a - b)));

  const start = async () => {
    setChecking(true);
    let c: Check;
    try {
      const r = await fetch("/api/ask/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: q.trim(), category, model }) });
      if (r.status === 503) {
        // Gemini gagal dan fallback aturan mati: beri tahu, jangan lanjut dengan aturan.
        toast(((await r.json().catch(() => ({}))) as { error?: string }).error ?? "Agen AI belum bisa dipakai. Coba lagi sebentar.");
        setChecking(false);
        return;
      }
      if (!r.ok) throw new Error(String(r.status));
      c = (await r.json()) as Check;
    } catch {
      const s = stripBudget(q.trim());
      c = { missing: [], clean: s.text, budgetRemoved: s.removed, mode: "rules" };
    }
    setChecking(false);
    if (!c.missing.length) return onAsk(picked, c.clean);
    setCheck(c);
    setAnswers([]);
    setDraft("");
  };

  const answer = (a: string) => {
    if (!check) return;
    const next = [...answers, { key: check.missing[answers.length].key, answer: a }];
    setDraft("");
    if (next.length >= check.missing.length) return onAsk(picked, withAnswers(check.clean, next));
    setAnswers(next);
  };

  if (check) {
    const step = answers.length;
    const m = check.missing[step];
    const preview = withAnswers(check.clean, answers);
    return (
      <div className="ask-card fade-in">
        <div className="flex items-center gap-2">
          <b className="text-md flex-1">Biar penyedia bisa langsung kasih total</b>
          <span className="text-xs muted">
            {step + 1}/{check.missing.length}
          </span>
          <EngineChip mode={check.mode} />
        </div>
        <div key={m.key} className="reg-pane-fwd mt-3">
          <p className="text-base">{m.question}</p>
          {m.options.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {m.options.map((o) => (
                <button key={o} type="button" className="chip" onClick={() => answer(o)}>
                  {o}
                </button>
              ))}
            </div>
          )}
          <form
            className="flex gap-2 mt-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (draft.trim()) answer(draft);
            }}
          >
            <input className="field flex-1" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={m.options.length ? "Atau tulis sendiri" : "Tulis jawabanmu"} maxLength={80} aria-label={m.question} />
            <button className="btn btn-sm" disabled={!draft.trim()}>
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
        <p className="field-label mt-4">Pesan yang akan dikirim</p>
        <blockquote className="ask-quote !mt-1">{preview}</blockquote>
        {check.budgetRemoved && (
          <p className="text-xs muted mt-2 flex items-center gap-1.5">
            <EyeOff size={13} /> Budget maksimalmu tidak ikut dikirim ke penyedia.
          </p>
        )}
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" className="btn btn-sm" onClick={() => setCheck(null)}>
            Ubah pesan
          </button>
          <button type="button" className="btn btn-sm btn-soft" onClick={() => onAsk(picked, withAnswers(check.clean, answers))}>
            Lewati, kirim sekarang
          </button>
        </div>
      </div>
    );
  }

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
      <button className="cta cta-sm mt-3" disabled={!picked.length || !q.trim() || checking} onClick={start}>
        {checking ? <LoaderCircle size={16} className="spin" /> : <Send size={16} />}
        <span>{checking ? "Mengecek kelengkapan…" : `Tanyakan ke ${picked.length} penyedia`}</span>
      </button>
    </div>
  );
}
export function AskTurn({ ask, hits, active, onHover, onPick, onCancel, onConfirm }: { ask: AskTurnData; hits: Hit[]; active: number | null; onHover: (n: number | null) => void; onPick: (n: number) => void; onCancel: () => void; onConfirm: (n: number, quoteId: string) => void }) {
  const { allConvs, model, askFollowup } = useStore();
  const base = ask.items.map((it) => {
    const c = allConvs.find((x) => x.id === it.convId);
    const h = hits.find((x) => x.n === it.n);
    const quote = c?.quotes.filter((x) => x.from === "them" && x.at >= ask.at).at(-1);
    const reply = c?.messages.filter((m) => m.from === "them" && m.kind === "text" && m.at >= ask.at).at(-1);
    return { ...it, conv: c, svc: h?.service, km: h?.km, name: h ? provider(h.service.providerId).name : "Penyedia", reply, quote };
  });
  // AG-01: setiap balasan dibaca agen ekstraksi → penawaran terstruktur, atau "belum menawarkan".
  const states = useOffers(base, ask.at, ask.question, model);
  const rows = base.map((r) => ({ ...r, st: states.get(r.convId) ?? { hasReply: false, loading: false, offer: null } }));
  const offers = rows.filter((r): r is typeof r & { st: { offer: Offer } } => !!r.st.offer?.isOffer).map((r) => ({ ...r, offer: r.st.offer }));
  const settled = rows.every((r) => r.st.hasReply && !r.st.loading);
  const replied = rows.filter((r) => r.st.hasReply).length;
  const chosen = rows.find((r) => r.n === ask.chosen);
  const pending = rows.find((r) => r.n === ask.pending);
  const [asked, setAsked] = useState<string[]>([]);

  const summary = (() => {
    if (!settled || !offers.length) return null;
    const today = offers.filter((r) => isKnown(r.offer.earliest) && /^hari ini/i.test(r.offer.earliest.value));
    const pool = today.length ? today : offers;
    const best = [...pool].filter((r) => effectiveTotal(r.offer) != null).sort((a, b) => effectiveTotal(a.offer)! - effectiveTotal(b.offer)!)[0] ?? pool[0];
    const lines = [offers.length === rows.length ? `Semua ${rows.length} penyedia sudah menawarkan. Ringkasnya:` : `${offers.length} dari ${rows.length} penyedia sudah menawarkan. Ringkasnya:`];
    for (const r of offers) lines.push(`- **${r.name}** [${r.n}]: ${offerText(r.offer)}.`);
    const why = today.includes(best) ? (today.length > 1 ? "bisa hari ini dengan total paling hemat" : "satu-satunya yang bisa hari ini") : effectiveTotal(best.offer) != null ? "total paling hemat" : "paling lengkap sejauh ini";
    lines.push(offers.length > 1 ? `Saranku [${best.n}]: ${why}. Mau ambil yang mana?` : `Mau ambil [${best.n}]?`);
    return { text: lines.join("\n"), best: best.n };
  })();

  const cites = useMemo(() => {
    const out: Service[] = [];
    for (const h of hits) out[h.n - 1] = h.service;
    return out;
  }, [hits]);

  // Penawaran lewat teks saja belum bisa disepakati: minta penyedia mengirim kartu penawaran supaya tercatat.
  const askCard = (r: (typeof rows)[number]) => {
    if (!r.conv) return;
    askFollowup(r.conv.id, "Saya mau ambil penawarannya kak. Boleh dikirim lewat tombol kartu penawaran di chat supaya tercatat?", "Siap kak, saya kirim kartunya ya.");
    setAsked((x) => [...x, r.convId]);
  };

  return (
    <AgentMsg
      meta={
        <>
          {!settled && <span className="pill">Menunggu balasan {replied}/{rows.length}</span>}
          {settled && !chosen && offers.length > 0 && <span className="pill pill-warning">Menunggu konfirmasimu</span>}
          {chosen && <span className="pill pill-success">Disepakati</span>}
        </>
      }
    >
      <p className="text-base">Aku sudah menanyakan ke {rows.length} penyedia:</p>
      <blockquote className="ask-quote">{ask.question}</blockquote>

      <ol className="grid gap-2">
        {rows.map((r) => {
          const o = r.st.offer;
          return (
            <li key={r.n} className="ask-row" data-on={active === r.n} data-chosen={ask.chosen === r.n || undefined} data-dim={(ask.chosen != null && ask.chosen !== r.n) || undefined} onMouseEnter={() => onHover(r.n)} onMouseLeave={() => onHover(null)}>
              <div className="flex items-center gap-2">
                <span className="cite !m-0">{r.n}</span>
                <b className="text-sm flex-1 truncate">{r.name}</b>
                {!r.st.hasReply ? (
                  <span className="ask-wait">
                    menunggu<span className="dots"><i /><i /><i /></span>
                  </span>
                ) : r.st.loading ? (
                  <span className="ask-wait">
                    membaca balasan<span className="dots"><i /><i /><i /></span>
                  </span>
                ) : o?.isOffer ? (
                  <span className="text-xs muted">menawarkan</span>
                ) : (
                  <span className="text-xs muted">belum menawarkan</span>
                )}
              </div>
              {r.reply && <p className="text-sm mt-2">{r.reply.text}</p>}
              {o && !r.st.loading && (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  {o.isOffer ? <span className="pill pill-brand">{offerText(o)}</span> : <span className="pill">{o.reason ? o.reason[0].toUpperCase() + o.reason.slice(1) : "Belum menyebut harga atau waktu"}</span>}
                  {o.engine !== "card" && <EngineChip mode={o.engine} />}
                  {r.conv && (
                    <Link href={`/chat/${r.conv.id}`} className="link !text-sm">
                      <MessageCircle size={14} /> Buka chat
                    </Link>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {settled && offers.length > 1 && <CompareTable rows={offers} question={ask.question} chosen={ask.chosen} />}

      {summary && (
        <div className="ai-a">
          <Answer text={summary.text} cites={cites} onCite={(n) => onHover(n)} active={active} />
        </div>
      )}

      {settled && offers.length > 0 && !chosen && !pending && (
        <div className="flex flex-wrap gap-2">
          {offers.map((r) =>
            r.quote?.status === "sent" ? (
              <button key={r.n} className={r.n === summary?.best ? "cta cta-sm" : "btn btn-sm"} onClick={() => onPick(r.n)}>
                <span>
                  Ambil [{r.n}] {r.name}
                </span>
              </button>
            ) : (
              <button key={r.n} className="btn btn-sm" onClick={() => askCard(r)} disabled={asked.includes(r.convId)} title="Penawaran ini baru lewat teks. Minta penyedia mengirim kartu penawaran supaya bisa disepakati.">
                <Send size={14} />
                <span>{asked.includes(r.convId) ? `Menunggu kartu [${r.n}]` : `Minta kartu penawaran [${r.n}]`}</span>
              </button>
            ),
          )}
        </div>
      )}

      {pending && pending.quote && !chosen && (
        <div className="ask-confirm fade-in">
          <p className="text-base">
            Konfirmasi: ambil <b>{pending.name}</b>, {pending.st.offer?.isOffer ? offerText(pending.st.offer) : quoteText(pending.quote)}?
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
