"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import Link from "next/link";
import { Bot, ClipboardList, Megaphone } from "lucide-react";
import { AREAS, CATEGORIES, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { parseNeed, type NeedCard } from "@oper/be/agent/parse";
import { NeedCardView } from "@/components/NeedCard";
import { Select } from "@/components/Select";
import { CatIcon } from "@/components/icons";
import { BackLink, Empty, EngineChip, Field } from "@/components/ui";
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
    <div className="page page-narrow">
      <BackLink />
      <h1 className="h1">Posting kebutuhan</h1>
      <p className="muted text-base mt-2">Tulis apa yang kamu butuh, kapan, di mana, dan fee-nya. Penyedia di sekitar akan menawarkan bantuan lewat chat.</p>

      <div className="mt-6 grid gap-4">
        <textarea className="field" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder="mis. butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb" aria-label="Kebutuhan" maxLength={500} />
        <p className="label -mb-1">Contoh</p>
        <div className="chips-wrap">
          {EXAMPLES.map((e) => (
            <button key={e} className="chip chip-sm !whitespace-normal !text-left" onClick={() => setRaw(e)}>
              {e}
            </button>
          ))}
        </div>
        <button className="btn btn-soft" onClick={tidy} disabled={!raw.trim() || busy}>
          {busy ? <span className="thinking-shimmer">Merapikan kebutuhanmu…</span> : (<><ClipboardList size={16} /> Rapikan jadi kartu</>)}
        </button>
        {err && <div className="notice notice-warn">{err}</div>}
      </div>

      {card && (
        <div className="mt-6 grid gap-4 fade-in">
          <div className="grid gap-3">
            <div className="flex items-center gap-2 text-sm muted">
              Pratinjau kartu <EngineChip mode={mode} />
            </div>
            <NeedCardView card={card} side="in" />
          </div>
          <div className="card pad grid gap-3">
            <b className="text-md">Periksa & ubah</b>
            <Field label="Kebutuhan">
              <input className="field" value={card.text} onChange={(e) => upd("text", e.target.value)} />
            </Field>
            <Field label="Kategori">
              <Select<CategoryCode | null>
                label="Kategori"
                value={card.category}
                onChange={(v) => upd("category", v)}
                options={[{ value: null, label: "Belum ditentukan" }, ...CATEGORIES.map((c) => ({ value: c.code as CategoryCode, label: c.label, icon: <CatIcon code={c.code} size={15} /> }))]}
              />
            </Field>
            <Field label="Area">
              <Select<AreaCode> label="Area" value={card.areas[0] ?? area} onChange={(v) => upd("areas", [v])} options={AREAS.map((a) => ({ value: a.code as AreaCode, label: a.label }))} />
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
                router.push("/chat");
              }}
            >
              <Megaphone size={18} />
              <span>Terbitkan</span>
            </button>
            <p className="footnote">Kartu publik tanpa kontak. Penyedia yang cocok dikabari, lalu menawarkan lewat chat.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  const { role } = useStore();
  if (role === "provider")
    return (
      <div className="page page-narrow page-head">
        <Empty icon={<Bot size={24} />} title="Posting kebutuhan khusus peminta jasa">
          <p className="muted mt-2 mb-4">Sebagai penyedia, biarkan agen pencari kerja yang mencarikan kebutuhan peminta untukmu.</p>
          <Link href="/agenda?new=later" className="btn">
            Jadwalkan agen pencari kerja
          </Link>
        </Empty>
      </div>
    );
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <NewNeed />
    </Suspense>
  );
}
