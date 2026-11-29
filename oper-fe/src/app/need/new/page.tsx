"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowLeft, Megaphone, Sparkles, Wand2 } from "lucide-react";
import { AREAS, CATEGORIES, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { parseNeed, type NeedCard } from "@oper/agent/parse";
import { NeedCardView } from "@/components/NeedCard";
import { EngineChip, Field } from "@/components/ui";
import { useStore } from "@/lib/store";

const EXAMPLES = ["butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb", "cari yang bisa pasang gorden 2 jendela besok sore di dago, budget 80rb", "titip beli martabak jatinangor dibawa jumat jam 5"];

function NewNeed() {
  const params = useSearchParams();
  const router = useRouter();
  const { model, postNeed, area, toast } = useStore();
  const [raw, setRaw] = useState(params.get("text") ?? "");
  const [card, setCard] = useState<NeedCard | null>(null);
  const [mode, setMode] = useState<"ai" | "rules" | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const tidy = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/need-card", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: raw, model }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setCard({ ...d.card, areas: d.card.areas.length ? d.card.areas : [area] });
      setMode(d.mode);
    } catch (e) {
      if (e instanceof Error && e.message) setErr(e.message);
      else {
        const c = parseNeed(raw);
        setCard({ ...c, areas: c.areas.length ? c.areas : [area] });
        setMode("rules");
      }
    } finally {
      setBusy(false);
    }
  };

  const upd = <K extends keyof NeedCard>(k: K, v: NeedCard[K]) => setCard((c) => (c ? { ...c, [k]: v } : c));

  return (
    <div className="page pt-3 pb-8">
      <button className="link mb-3" onClick={() => router.back()}>
        <ArrowLeft size={15} /> Kembali
      </button>
      <h1 className="h1">Posting kebutuhan</h1>
      <p className="muted text-[13.5px] mt-1">Tulis apa yang kamu butuh, kapan, di mana, dan fee-nya. Penyedia di sekitar akan menawarkan bantuan lewat chat.</p>

      <div className="mt-4 grid gap-3">
        <textarea className="field" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="mis. butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb" aria-label="Kebutuhan" maxLength={500} />
        <div className="chips !mx-0 !px-0 flex-wrap !overflow-visible">
          {EXAMPLES.map((e) => (
            <button key={e} className="chip !min-h-[32px] !text-[12px] !whitespace-normal !text-left" onClick={() => setRaw(e)}>
              <Sparkles size={12} className="text-[var(--violet)] flex-none" /> {e}
            </button>
          ))}
        </div>
        <button className="btn btn-soft" onClick={tidy} disabled={!raw.trim() || busy}>
          {busy ? <span className="thinking-shimmer">Merapikan kebutuhanmu…</span> : (<><Wand2 size={16} /> Rapikan jadi kartu</>)}
        </button>
        {err && <div className="notice notice-warn">{err}</div>}
      </div>

      {card && (
        <div className="mt-5 grid gap-4 fade-in lg:grid-cols-2 lg:items-start">
          <div className="grid gap-3">
            <div className="flex items-center gap-2 text-[12.5px] muted">
              Pratinjau kartu <EngineChip mode={mode} />
            </div>
            <NeedCardView card={card} side="in" />
          </div>
          <div className="card pad grid gap-3">
            <b className="text-[14px]">Periksa & ubah</b>
            <Field label="Kebutuhan">
              <input className="field" value={card.text} onChange={(e) => upd("text", e.target.value)} />
            </Field>
            <Field label="Kategori">
              <select className="field" value={card.category ?? ""} onChange={(e) => upd("category", (e.target.value || null) as CategoryCode | null)}>
                <option value="">Lainnya</option>
                {CATEGORIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Area">
              <select className="field" value={card.areas[0] ?? area} onChange={(e) => upd("areas", [e.target.value as AreaCode])}>
                {AREAS.map((a) => (
                  <option key={a.code} value={a.code}>
                    {a.label}
                  </option>
                ))}
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Kapan">
                <input className="field" value={card.neededText ?? ""} onChange={(e) => upd("neededText", e.target.value || null)} placeholder="Tidak disebut" />
              </Field>
              <Field label="Durasi">
                <input className="field" value={card.duration ?? ""} onChange={(e) => upd("duration", e.target.value || null)} placeholder="Tidak disebut" />
              </Field>
            </div>
            <Field label="Fee / budget (Rp)">
              <input className="field tabular" inputMode="numeric" value={card.budget ?? ""} onChange={(e) => upd("budget", e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null)} placeholder="Tidak disebut" />
            </Field>
            <button
              className="cta"
              onClick={() => {
                postNeed(card);
                toast("Kebutuhan terbit di Sekitar");
                router.push("/feed");
              }}
            >
              <span className="cta-shine" aria-hidden="true" />
              <Megaphone size={18} />
              <span>Terbitkan</span>
            </button>
            <p className="text-[11.5px] muted text-center">Kartu publik tanpa kontak. Penyedia yang cocok dikabari, lalu menawarkan lewat chat.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <NewNeed />
    </Suspense>
  );
}
