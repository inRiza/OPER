"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUp, MessageCircle, Scale, Sparkles, X } from "lucide-react";
import { publicSummary } from "@oper/be/search";
import type { Service } from "@oper/be/seed";
import { priceFrom, provider } from "@oper/be/seed";
import { rupiah } from "@oper/be/domain";
import { modelLabel } from "@oper/agent/models";
import { useStore } from "@/lib/store";
import { EngineChip } from "./ui";

type Turn = { role: "user" | "assistant"; content: string; flagged?: boolean; mode?: "ai" | "rules"; error?: boolean };

export const SEP = "\u001e";

function renderInline(text: string, cites: Service[], onCite: (n: number) => void, active: number | null) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[\d+\])/g);
  return parts.map((p, i) => {
    const c = p.match(/^\[(\d+)\]$/);
    if (c) {
      const n = Number(c[1]);
      const s = cites[n - 1];
      if (!s) return <span key={i}>{p}</span>;
      return (
        <button key={i} className="cite" data-on={active === n} onClick={() => onCite(n)} onMouseEnter={() => onCite(n)} title={`${s.title} · ${provider(s.providerId).name} · ${priceFrom(s) != null ? rupiah(priceFrom(s)!) : "tarif tidak disebut"}`} aria-label={`Sumber ${n}: ${s.title}`}>
          {n}
        </button>
      );
    }
    if (p.startsWith("**")) return <b key={i}>{p.slice(2, -2)}</b>;
    return <span key={i}>{p}</span>;
  });
}

export function Answer({ text, cites, onCite, active }: { text: string; cites: Service[]; onCite: (n: number) => void; active: number | null }) {
  const lines = text.split("\n").filter((l) => l.trim());
  const out: React.ReactNode[] = [];
  let list: React.ReactNode[] = [];
  const flush = () => {
    if (list.length) out.push(<ul key={`u${out.length}`}>{list}</ul>);
    list = [];
  };
  lines.forEach((l, i) => {
    if (/^\s*[-*•]\s+/.test(l)) list.push(<li key={i}>{renderInline(l.replace(/^\s*[-*•]\s+/, ""), cites, onCite, active)}</li>);
    else {
      flush();
      out.push(<p key={i}>{renderInline(l, cites, onCite, active)}</p>);
    }
  });
  flush();
  return <>{out}</>;
}

export function AssistantPanel({ sources, context, onCite, onClose, seed }: { sources: Service[]; context: string; onCite: (n: number | null) => void; onClose?: () => void; seed?: string }) {
  const { model } = useStore();
  const reduce = useReducedMotion();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const cites = sources.slice(0, 10);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: "smooth" });
  }, [turns]);

  async function ask(q: string) {
    if (!q.trim() || busy) return;
    const history = turns.filter((t) => !t.error).map((t) => ({ role: t.role, content: t.content }));
    setTurns((t) => [...t, { role: "user", content: q }, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history, model, sources: cites.map((s, i) => ({ ...publicSummary(s), n: i + 1, id: s.id })) }),
      });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        const [visible] = acc.split(SEP);
        setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: visible }]);
      }
      const [, tail] = acc.split(SEP);
      if (tail) {
        const fin = JSON.parse(tail) as { text: string; flagged: boolean; mode: "ai" | "rules" };
        setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: fin.text, flagged: fin.flagged, mode: fin.mode }]);
      }
    } catch {
      setTurns((t) => [...t.slice(0, -1), { role: "assistant", content: "AI sedang tidak tersedia. Hasil pencarian dan bandingkan tetap bisa dipakai.", error: true }]);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (seed && !asked.current) {
      asked.current = true;
      ask(seed);
    }
  });

  const cite = (n: number) => {
    setActive(n);
    onCite(n);
  };

  const ideas = ["Mana yang paling cocok kalau butuh besok pagi?", "Yang paling murah dan bisa antar-jemput?", "Siapa yang rekam jejaknya paling bagus?"];
  const compareIds = cites.slice(0, 3).map((s) => s.id).join(",");

  return (
    <section className="ai-panel h-full" aria-label="Tanya AI">
      <div className="ai-head">
        <span className="ai-orb" data-busy={busy}>
          <Sparkles size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-extrabold text-[15px] tracking-tight">Tanya AI</div>
          <div className="text-[11.5px] muted truncate">
            {cites.length} jasa dari {context} · {modelLabel(model)}
          </div>
        </div>
        {onClose && (
          <button className="icon-btn" onClick={onClose} aria-label="Tutup Tanya AI">
            <X size={17} />
          </button>
        )}
      </div>
      <div className="ai-body" ref={body} aria-live="polite">
        {!turns.length && (
          <div className="fade-in">
            <p className="text-[13.5px] muted leading-relaxed">Aku hanya menjawab dari jasa di daftar ini dan selalu menyebut sumbernya. Tarif atau jadwal yang tidak ditulis penyedia akan kubilang &quot;tidak disebut&quot;.</p>
            <div className="grid gap-2 mt-3 stagger">
              {ideas.map((q) => (
                <button key={q} className="chip !justify-start !rounded-2xl !text-left !whitespace-normal !py-2.5" onClick={() => ask(q)}>
                  <Sparkles size={13} className="text-[var(--violet)] flex-none" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.map((t, i) =>
          t.role === "user" ? (
            <motion.div key={i} className="ai-q" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              {t.content}
            </motion.div>
          ) : (
            <motion.div key={i} className="ai-a" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              {!t.content && busy ? (
                <span className="thinking-shimmer text-[13.5px]">Membaca {cites.length} jasa…</span>
              ) : (
                <>
                  <Answer text={t.content} cites={cites} onCite={cite} active={active} />
                  {busy && i === turns.length - 1 && <span className="caret" />}
                  {!busy || i < turns.length - 1 ? (
                    <div className="mt-3 grid gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <EngineChip mode={t.error ? null : (t.mode ?? null)} />
                        {t.flagged && <span className="pill pill-warning">Sebagian angka disaring guard</span>}
                      </div>
                      {!t.error && (
                        <div className="flex gap-2 flex-wrap">
                          {cites.length >= 2 && (
                            <Link href={`/compare?ids=${compareIds}`} className="btn btn-sm">
                              <Scale size={14} /> Bandingkan [1][2][3]
                            </Link>
                          )}
                          {cites[0] && (
                            <Link href={`/s/${cites[0].id}`} className="btn btn-sm">
                              <MessageCircle size={14} /> Lihat [1]
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  ) : null}
                </>
              )}
            </motion.div>
          ),
        )}
        {cites.length > 0 && turns.length > 0 && (
          <div className="ai-sources">
            {cites.slice(0, 6).map((s, i) => (
              <button key={s.id} className="ai-src" onClick={() => cite(i + 1)}>
                <b>{i + 1}</b>
                <span className="truncate max-w-[150px]">{s.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <form
        className="ai-input"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tanya soal jasa di daftar ini…" aria-label="Pertanyaan untuk AI" />
        <button className="send-btn" disabled={!input.trim() || busy} aria-label="Kirim pertanyaan">
          <ArrowUp size={19} />
        </button>
      </form>
    </section>
  );
}
