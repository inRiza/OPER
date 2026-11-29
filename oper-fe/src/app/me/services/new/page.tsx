"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Plus, Rocket, ShieldCheck, Sparkles, Trash2, Wand2 } from "lucide-react";
import { AREAS, CATEGORIES, scheduleText, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { parseDraft, parseSchedule, type ServiceDraft } from "@oper/agent/parse";
import { CatIcon } from "@/components/icons";
import { EngineChip, Field, Unknown } from "@/components/ui";
import { useStore } from "@/lib/store";

const EXAMPLE = "servis laptop, ganti thermal paste 75rb, install ulang 100rb, bisa ke kos daerah dago dan cisitu, senin-sabtu 10-21, wa 0812 3456 7890";

export default function NewService() {
  const router = useRouter();
  const { model, publishService, toast } = useStore();
  const [cat, setCat] = useState<CategoryCode | null>(null);
  const [raw, setRaw] = useState("");
  const [draft, setDraft] = useState<ServiceDraft | null>(null);
  const [mode, setMode] = useState<"ai" | "rules" | null>(null);
  const [contacts, setContacts] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [schedText, setSchedText] = useState("");

  const fill = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/services/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: raw, category: cat, model }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setDraft(d.draft);
      setMode(d.mode);
      setContacts(d.contacts);
    } catch (e) {
      if (e instanceof Error && e.message) setErr(e.message);
      else {
        setDraft(parseDraft(raw, cat));
        setMode("rules");
      }
    } finally {
      setBusy(false);
    }
  };

  const manual = () => {
    setDraft({ category: cat, title: "", description: "", packages: [{ name: "", priceMin: null, unit: null }], areas: [], schedule: null, pickup: null, terms: null, questions: [] });
    setMode(null);
  };

  const upd = <K extends keyof ServiceDraft>(k: K, v: ServiceDraft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const ok = draft && draft.category && draft.title.trim().length >= 3 && draft.areas.length > 0;

  return (
    <div className="page pt-3 pb-8">
      <button className="link mb-3" onClick={() => router.back()}>
        <ArrowLeft size={15} /> Kembali
      </button>
      <h1 className="h1">Tawarkan jasa</h1>
      <p className="muted text-[13.5px] mt-1">Ceritakan jasamu dengan bahasa sendiri, atau tempel teks promo lama. AI menyiapkan profil, kamu tinggal periksa.</p>

      <div className="mt-4">
        <span className="field-label">1. Kategori</span>
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button key={c.code} className={`chip ${cat === c.code ? "on" : ""}`} onClick={() => setCat(c.code)} aria-pressed={cat === c.code}>
              <CatIcon code={c.code} size={14} /> {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <Field label="2. Ceritakan jasamu">
          <textarea className="field" value={raw} onChange={(e) => setRaw(e.target.value)} placeholder={EXAMPLE} maxLength={1500} />
        </Field>
        <div className="flex gap-2 flex-wrap">
          <button className="btn btn-soft flex-1" onClick={fill} disabled={!raw.trim() || busy}>
            {busy ? <span className="thinking-shimmer">Menyiapkan draf…</span> : (<><Wand2 size={16} /> Isi otomatis</>)}
          </button>
          <button className="btn" onClick={() => setRaw(EXAMPLE)}>
            <Sparkles size={15} /> Contoh
          </button>
          <button className="btn btn-ghost" onClick={manual}>
            Isi manual
          </button>
        </div>
        {err && <div className="notice notice-warn">{err}</div>}
      </div>

      {draft && (
        <div className="card pad mt-5 grid gap-3 fade-in">
          <div className="flex items-center gap-2">
            <b className="text-[15px] flex-1">3. Periksa draf</b>
            <EngineChip mode={mode} />
          </div>
          {contacts > 0 && (
            <div className="notice notice-safe">
              <ShieldCheck size={15} className="flex-none" /> {contacts} kontak terdeteksi dan disamarkan sebelum diproses AI. Kontak tidak tampil di profil publik.
            </div>
          )}
          {draft.questions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {draft.questions.map((q) => (
                <span key={q} className="unknown !py-1 !text-[12px]">
                  {q}
                </span>
              ))}
            </div>
          )}
          <Field label="Kategori">
            <select className="field" value={draft.category ?? ""} onChange={(e) => upd("category", (e.target.value || null) as CategoryCode | null)}>
              <option value="">Pilih kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Judul">
            <input className="field" value={draft.title} onChange={(e) => upd("title", e.target.value)} maxLength={80} />
          </Field>
          <Field label="Deskripsi">
            <textarea className="field !min-h-[80px]" value={draft.description} onChange={(e) => upd("description", e.target.value)} />
          </Field>
          <div>
            <span className="field-label">Paket & tarif</span>
            <div className="grid gap-2">
              {draft.packages.map((p, i) => (
                <div key={i} className="grid grid-cols-[1fr_110px_70px_auto] gap-2">
                  <input className="field !min-h-[44px]" value={p.name} placeholder="Nama paket" onChange={(e) => upd("packages", draft.packages.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <input className="field !min-h-[44px] tabular" inputMode="numeric" value={p.priceMin ?? ""} placeholder="Tarif" onChange={(e) => upd("packages", draft.packages.map((x, j) => (j === i ? { ...x, priceMin: e.target.value ? Number(e.target.value.replace(/\D/g, "")) : null } : x)))} />
                  <input className="field !min-h-[44px]" value={p.unit ?? ""} placeholder="/unit" onChange={(e) => upd("packages", draft.packages.map((x, j) => (j === i ? { ...x, unit: e.target.value || null } : x)))} />
                  <button className="icon-btn !h-[44px]" aria-label="Hapus paket" onClick={() => upd("packages", draft.packages.filter((_, j) => j !== i))}>
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button className="btn btn-sm btn-ghost !justify-start" onClick={() => upd("packages", [...draft.packages, { name: "", priceMin: null, unit: null }])}>
                <Plus size={14} /> Tambah paket
              </button>
            </div>
          </div>
          <div>
            <span className="field-label">Area layanan</span>
            <div className="flex flex-wrap gap-1.5">
              {AREAS.map((a) => {
                const on = draft.areas.includes(a.code);
                return (
                  <button key={a.code} className={`chip !min-h-[34px] !text-[12.5px] ${on ? "on" : ""}`} aria-pressed={on} onClick={() => upd("areas", on ? draft.areas.filter((x) => x !== a.code) : [...draft.areas, a.code as AreaCode])}>
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>
          <Field label="Jadwal">
            <div className="text-[13px] mb-1.5">{draft.schedule ? scheduleText(draft.schedule) : <Unknown />}</div>
            <input className="field" value={schedText} onChange={(e) => (setSchedText(e.target.value), upd("schedule", parseSchedule(e.target.value) ?? draft.schedule))} placeholder="ubah, mis. senin-sabtu 08-20" />
          </Field>
          <div className="flex items-center justify-between gap-3">
            <span className="field-label !mb-0">Antar-jemput / datang ke lokasi</span>
            <button className="switch" role="switch" aria-checked={draft.pickup === true} onClick={() => upd("pickup", draft.pickup === true ? false : true)} aria-label="Antar-jemput" />
          </div>
          <Field label="Syarat">
            <input className="field" value={draft.terms ?? ""} onChange={(e) => upd("terms", e.target.value || null)} placeholder="Tidak disebut" />
          </Field>
          <button
            className="cta mt-1"
            disabled={!ok}
            onClick={() => {
              const id = publishService({ category: draft.category!, title: draft.title.trim(), description: draft.description, areas: draft.areas, schedule: draft.schedule, packages: draft.packages.filter((p) => p.name.trim()).map((p) => ({ name: p.name, priceMin: p.priceMin, unit: p.unit })), pickup: draft.pickup, terms: draft.terms, faq: [] });
              toast("Jasamu sudah tampil di pencarian");
              router.push(`/s/${id}`);
            }}
          >
            <span className="cta-shine" aria-hidden="true" />
            <Rocket size={18} />
            <span>Terbitkan</span>
          </button>
          {!ok && <p className="text-[12px] muted text-center">Lengkapi kategori, judul, dan minimal satu area.</p>}
        </div>
      )}
    </div>
  );
}
