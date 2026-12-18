"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { Check, FileText, MessageSquareText, Plus, Send, ShieldCheck, Trash2 } from "lucide-react";
import { AREAS, CATEGORIES, areaOf, catLabel, scheduleText, type AreaCode, type CategoryCode, type LatLng, type Slot } from "@oper/be/domain";
import { LocationPicker } from "@/components/LocationPicker";
import { AREA_OPTIONS, MultiSelect } from "@/components/Select";
import { FIELD_LABEL, completeness, type KbField } from "@oper/be/kb";
import type { Service } from "@oper/be/seed";
import { parseDraft, parseQuery, parseSchedule, type ServiceDraft } from "@oper/be/agent/parse";
import { CatIcon } from "@/components/icons";
import { BackLink, EngineChip } from "@/components/ui";
import { useStore } from "@/lib/store";

/* Pendaftaran penyedia 6 langkah (PRD § Pendaftaran Penyedia dan Knowledge Base Agen).
   Semua interaksi di aplikasi: tidak ada kolom nomor WA. Setiap isian dipakai agen. */

type PkgForm = { name: string; price: string; unit: string; includes: string; leadTime: string };
type FeeForm = { name: string; amount: string; condition: string };
type Form = {
  category: CategoryCode | null;
  title: string;
  description: string;
  areas: AreaCode[];
  scheduleText: string;
  schedule: Slot[] | null;
  pickup: "yes" | "no" | "depends" | null;
  pickupAreas: AreaCode[];
  packages: PkgForm[];
  minOrder: string;
  feesMode: "unknown" | "none" | "list";
  fees: FeeForm[];
  notServed: string;
  payment: string[];
  aliases: string;
  terms: string;
  faq: { q: string; a: string }[];
};
type Preview = { answers: { q: string; a: string; field: KbField | null; fieldLabel: string | null; missing: boolean }[]; completeness: { done: number; total: number; missing: KbField[] }; mode: "ai" | "rules" };

const STEPS = ["Akun", "Profil", "Cerita", "Lengkapi", "FAQ", "Uji & terbit"];
const PAYMENTS = ["Tunai", "Transfer", "QRIS", "E-wallet"];
const REPLY = [
  [15, "< 15 menit"],
  [60, "< 1 jam"],
  [240, "Hari yang sama"],
  [null, "Belum tahu"],
] as const;
const EMPTY_PKG: PkgForm = { name: "", price: "", unit: "", includes: "", leadTime: "" };
const EMPTY: Form = { category: null, title: "", description: "", areas: [], scheduleText: "", schedule: null, pickup: null, pickupAreas: [], packages: [{ ...EMPTY_PKG }], minOrder: "", feesMode: "unknown", fees: [], notServed: "", payment: [], aliases: "", terms: "", faq: [] };

/** Field knowledge base → langkah dan elemen yang harus diisi. */
const FIELD_AT: Record<KbField, [number, string]> = { price: [4, "fld-packages"], leadTime: [4, "fld-packages"], pickup: [4, "fld-pickup"], extraFees: [4, "fld-fees"], schedule: [4, "fld-schedule"], minOrder: [4, "fld-min"], terms: [4, "fld-terms"], payment: [4, "fld-payment"], faq: [5, "fld-faq"] };

const list = (t: string) => t.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
const num = (t: string) => (t.trim() ? Number(t.replace(/\D/g, "")) || null : null);

function toBody(f: Form, fromDraft: Set<string>) {
  return {
    category: f.category,
    title: f.title,
    description: f.description,
    areas: f.areas,
    schedule: f.schedule,
    pickup: f.pickup,
    pickupAreas: f.pickup === "yes" ? f.pickupAreas : [],
    packages: f.packages.filter((p) => p.name.trim()).map((p) => ({ name: p.name, priceMin: num(p.price), priceMax: null, unit: p.unit.trim() || null, includes: list(p.includes), leadTime: p.leadTime.trim() || null })),
    minOrder: f.minOrder.trim() || null,
    extraFees: f.feesMode === "unknown" ? null : f.feesMode === "none" ? [] : f.fees.filter((x) => x.name.trim()).map((x) => ({ name: x.name, amount: num(x.amount), condition: x.condition.trim() || null })),
    notServed: list(f.notServed),
    paymentMethods: f.payment,
    aliases: list(f.aliases),
    terms: f.terms.trim() || null,
    faq: f.faq.filter((x) => x.q.trim() && x.a.trim()),
    // Asal tiap field: nilai dari draf AI dianggap terkonfirmasi setelah penyedia meninjau langkahnya
    fieldSources: Object.fromEntries(["title", "description", "areas", "packages", "schedule", "pickup", "terms"].map((k) => [k, fromDraft.has(k) ? "ai_draft_confirmed" : "provider"])),
  };
}

/** Untuk kartu kelengkapan di layar (logika sama dengan server). */
function asService(f: Form): Pick<Service, "packages" | "pickup" | "extraFees" | "schedule" | "faq" | "minOrder" | "terms" | "paymentMethods"> {
  const b = toBody(f, new Set());
  return { packages: b.packages, pickup: f.pickup === "yes" ? true : f.pickup === "no" ? false : null, extraFees: b.extraFees, schedule: f.schedule, faq: b.faq, minOrder: b.minOrder, terms: b.terms, paymentMethods: b.paymentMethods };
}

function fromService(s: Service): Form {
  return {
    category: s.category,
    title: s.title,
    description: s.description,
    areas: s.areas,
    scheduleText: s.schedule ? scheduleText(s.schedule) : "",
    schedule: s.schedule,
    pickup: s.pickup === true ? "yes" : s.pickup === false ? "no" : "depends",
    pickupAreas: s.pickupAreas ?? [],
    packages: s.packages.length ? s.packages.map((p) => ({ name: p.name, price: p.priceMin != null ? String(p.priceMin) : "", unit: p.unit ?? "", includes: (p.includes ?? []).join(", "), leadTime: p.leadTime ?? "" })) : [{ ...EMPTY_PKG }],
    minOrder: s.minOrder ?? "",
    feesMode: s.extraFees == null ? "unknown" : s.extraFees.length ? "list" : "none",
    fees: (s.extraFees ?? []).map((x) => ({ name: x.name, amount: x.amount != null ? String(x.amount) : "", condition: x.condition ?? "" })),
    notServed: (s.notServed ?? []).join(", "),
    payment: s.paymentMethods ?? [],
    aliases: (s.aliases ?? []).join(", "),
    terms: s.terms ?? "",
    faq: s.faq,
  };
}

const plain = (t: string) => t.replace(/\*\*/g, "").replace(/\s*\[\d+\]/g, "");

function Wizard() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("edit");
  const { model, user, allServices, catalogReady, refreshCatalog, setProviderId, toast } = useStore();
  const editing = useMemo(() => (editId ? allServices.find((x) => x.id === editId) ?? null : null), [editId, allServices]);

  const [step, setStep] = useState(1);
  const [consent, setConsent] = useState(false);
  const [prof, setProf] = useState<{ name: string; baseArea: AreaCode | null; loc: LatLng | null; areas: AreaCode[]; replyMin: number | null } | null>(null);
  const [hasProfile, setHasProfile] = useState(false);
  const [raw, setRaw] = useState("");
  // ?cat= dari pendaftaran: jenis jasa utama yang dipilih saat daftar
  const [form, setForm] = useState<Form>(() => {
    const cat = params.get("cat");
    return { ...EMPTY, category: CATEGORIES.some((c) => c.code === cat) ? (cat as CategoryCode) : null };
  });
  // "Jasa lainnya": jasa di luar 10 kategori, ditulis sendiri (bisa terbawa dari pendaftaran lewat ?jenis=).
  const [other, setOther] = useState(() => (params.get("jenis") ?? "").slice(0, 60));
  const isOther = form.category === "lainnya";
  const otherOk = !isOther || other.trim().length >= 3;
  const suggested = isOther && other.trim().length >= 3 ? parseQuery(other).category : null;
  /** Jasa lainnya masuk ke judul (bila kosong) dan kata kunci, supaya ditemukan lewat pencarian. */
  const withOther = () => {
    const o = other.trim();
    if (!isOther || !o) return;
    setForm((f) => {
      const al = f.aliases.split(",").map((x) => x.trim()).filter(Boolean);
      return { ...f, title: f.title.trim() ? f.title : o[0].toUpperCase() + o.slice(1), aliases: al.some((x) => x.toLowerCase() === o.toLowerCase()) ? f.aliases : [o, ...al].join(", ") };
    });
  };
  const [fromDraft, setFromDraft] = useState<Set<string>>(new Set());
  const [questions, setQuestions] = useState<string[]>([]);
  const [contacts, setContacts] = useState(0);
  const [mode, setMode] = useState<"ai" | "rules" | null>(null);
  const [suggest, setSuggest] = useState<string[]>([]);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<{ text: string; field?: string } | null>(null);
  const [loaded, setLoaded] = useState(false);
  // Langkah terjauh yang pernah dicapai: setelah "Isi sekarang" ke langkah 4, bisa langsung kembali ke Uji.
  const [reached, setReached] = useState(1);

  // Profil penyedia yang sudah ada (dari server) + mode edit
  useEffect(() => {
    let dead = false;
    fetch("/api/providers/me")
      .then((r) => (r.ok ? r.json() : { provider: null }))
      .then((d: { provider: { name: string; baseArea: AreaCode | null; loc: LatLng | null; areas: AreaCode[]; replyMin: number | null } | null }) => {
        if (dead) return;
        if (d.provider) {
          setProf({ name: d.provider.name, baseArea: d.provider.baseArea, loc: d.provider.loc ?? null, areas: d.provider.areas, replyMin: d.provider.replyMin });
          setHasProfile(true);
          setConsent(true);
          // Profil sudah ada (mis. baru dibuat saat daftar): langsung ke Cerita, area layanan ikut profil
          if (!editId) {
            setStep((s) => (s === 1 ? 3 : s));
            setReached((r) => Math.max(r, 3));
            setForm((f) => (f.areas.length ? f : { ...f, areas: d.provider!.areas }));
          }
        } else setProf({ name: user?.name ?? "", baseArea: null, loc: null, areas: [], replyMin: null });
        setLoaded(true);
      })
      .catch(() => !dead && setLoaded(true));
    return () => {
      dead = true;
    };
  }, [user?.name, editId]);

  const [editLoaded, setEditLoaded] = useState<string | null>(null);
  if (editing && editLoaded !== editing.id) {
    setEditLoaded(editing.id);
    setForm(fromService(editing));
    setStep(4);
  }

  const up = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setPreview(null);
  };
  const go = (n: number, focus?: string) => {
    setErr(null);
    setStep(n);
    setReached((r) => Math.max(r, n));
    if (n === 5 && form.category && !suggest.length)
      fetch("/api/services/faq-suggest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ category: form.category, existing: form.faq.map((x) => x.q) }) })
        .then((r) => r.json())
        .then((d: { questions: string[] }) => setSuggest(d.questions ?? []))
        .catch(() => {});
    if (n === 6) runPreview();
    setTimeout(() => (focus ? document.getElementById(focus)?.scrollIntoView({ behavior: "smooth", block: "center" }) : window.scrollTo({ top: 0, behavior: "smooth" })), 60);
  };

  /* Langkah 2: simpan profil penyedia */
  const saveProfile = async () => {
    if (!prof) return;
    setBusy("profile");
    setErr(null);
    try {
      const r = await fetch("/api/providers/me", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...prof, consent }) });
      const d = await r.json();
      if (!r.ok) return setErr({ text: d.error, field: d.field });
      setProviderId(d.provider.id);
      setHasProfile(true);
      go(3);
    } finally {
      setBusy(null);
    }
  };

  /* Langkah 3: cerita bebas → draf */
  const applyDraft = (d: ServiceDraft) => {
    const got = new Set<string>();
    const f: Form = { ...form, category: d.category ?? form.category };
    if (d.title) {
      f.title = d.title;
      got.add("title");
    }
    if (d.description) {
      f.description = d.description;
      got.add("description");
    }
    if (d.areas.length) {
      f.areas = d.areas;
      got.add("areas");
    }
    if (d.schedule) {
      f.schedule = d.schedule;
      f.scheduleText = scheduleText(d.schedule);
      got.add("schedule");
    }
    if (d.pickup !== null) {
      f.pickup = d.pickup ? "yes" : "no";
      got.add("pickup");
    }
    if (d.terms) {
      f.terms = d.terms;
      got.add("terms");
    }
    if (d.packages.length) {
      f.packages = d.packages.map((p) => ({ ...EMPTY_PKG, name: p.name, price: p.priceMin != null ? String(p.priceMin) : "", unit: p.unit ?? "" }));
      got.add("packages");
    }
    if (!f.areas.length && prof?.areas.length) f.areas = prof.areas;
    setForm(f);
    setFromDraft(got);
    setQuestions(d.questions);
  };
  const makeDraft = async () => {
    setBusy("draft");
    setErr(null);
    try {
      const r = await fetch("/api/services/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: isOther && other.trim() ? `Jasa: ${other.trim()}. ${raw}` : raw, category: form.category, model }) });
      const d = await r.json();
      if (!r.ok) return setErr({ text: d.error });
      applyDraft(d.draft);
      setMode(d.mode);
      setContacts(d.contacts);
    } catch {
      applyDraft(parseDraft(raw, form.category));
      setMode("rules");
    } finally {
      setBusy(null);
    }
    withOther();
    go(4);
  };

  const step4Ok = form.category && form.title.trim().length >= 3 && form.areas.length && form.packages.some((p) => p.name.trim()) && form.pickup;

  /* Langkah 6: uji agen dari draf + terbit */
  const runPreview = async () => {
    setBusy("preview");
    try {
      const r = await fetch("/api/services/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ draft: toBody(form, fromDraft), providerName: prof?.name, model }) });
      if (r.ok) setPreview(await r.json());
    } finally {
      setBusy(null);
    }
  };
  const publish = async () => {
    setBusy("publish");
    setErr(null);
    try {
      const r = await fetch(editing ? `/api/services/${editing.id}` : "/api/services", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(toBody(form, fromDraft)) });
      const d = await r.json();
      if (!r.ok) {
        setErr({ text: d.error, field: d.field });
        if (d.field && d.field in FIELD_AT) go(FIELD_AT[d.field as KbField][0], FIELD_AT[d.field as KbField][1]);
        else if (d.field === "provider") go(2);
        else if (d.field) go(4, `fld-${d.field}`);
        return;
      }
      await refreshCatalog();
      toast(editing ? "Perubahan tersimpan. Agen langsung memakai data terbaru." : "Jasamu sudah terbit dan bisa dicari semua orang.");
      router.push(`/s/${d.service.id}`);
    } finally {
      setBusy(null);
    }
  };

  const comp = completeness(asService(form));

  if (!loaded || (editId && !catalogReady)) return <div className="skeleton h-40 mt-6" />;
  if (editId && !editing)
    return (
      <div className="page page-narrow">
        <BackLink href="/me" />
        <p className="muted">Layanan tidak ditemukan atau bukan milikmu.</p>
      </div>
    );

  return (
    <div className="page page-narrow">
      <BackLink href="/me" />
      <h1 className="h1">{editing ? "Ubah layanan" : "Tawarkan jasa"}</h1>
      <p className="muted text-base mt-2">{editing ? "Perubahan langsung dipakai pencarian dan agen." : "Enam langkah singkat. Semua percakapan dengan peminta lewat chat Oper, tanpa perlu nomor WA."}</p>

      <ol className="wiz-steps mt-6" aria-label="Langkah pendaftaran">
        {STEPS.map((s, i) => (
          <li key={s} data-state={i + 1 < step ? "done" : i + 1 === step ? "current" : "next"}>
            <button type="button" disabled={(i + 1 > reached && !(editing && i + 1 >= 4)) || (i + 1 > 4 && !step4Ok)} onClick={() => go(i + 1)}>
              <span className="dot">{i + 1 < step ? <Check size={12} strokeWidth={3} /> : i + 1}</span>
              <span className="lbl">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      {err && <div className="notice notice-warn mt-4">{err.text}</div>}

      {/* 1. Akun + persetujuan */}
      {step === 1 && (
        <section className="wiz-card">
          <h2 className="h2">Masuk sebagai {user?.name}</h2>
          <p className="text-sm muted">{user?.email}</p>
          <label className="wiz-check">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>Saya setuju nama usaha, area, tarif, jadwal, dan FAQ layanan saya tampil publik di Oper dan dibaca agen untuk menjawab peminta. Peminta menghubungi saya lewat chat Oper.</span>
          </label>
          <button className="cta" disabled={!consent} onClick={() => go(hasProfile ? 3 : 2)}>
            Lanjut
          </button>
        </section>
      )}

      {/* 2. Profil penyedia */}
      {step === 2 && prof && (
        <section className="wiz-card">
          <label className="block" id="fld-name">
            <span className="field-label">Nama tampil</span>
            <input className="field" value={prof.name} onChange={(e) => setProf({ ...prof, name: e.target.value })} placeholder="mis. Laundry Bu Yati" maxLength={60} />
            <span className="wiz-hint">Dipakai agen saat menyebut jasamu di rekomendasi.</span>
          </label>
          <LocationPicker
            value={prof.loc}
            fallbackArea={prof.baseArea ?? "ganesha"}
            label="Lokasi usahamu"
            onChange={(p) => {
              const a = areaOf(p).area;
              setProf({ ...prof, loc: p, baseArea: a, areas: [...new Set([a, ...prof.areas])] });
            }}
          />
          <div>
            <span className="field-label">Area yang kamu layani</span>
            <MultiSelect label="Area yang kamu layani" value={prof.areas} options={AREA_OPTIONS} onChange={(areas) => setProf({ ...prof, areas })} locked={prof.baseArea ? [prof.baseArea] : []} placeholder="Pilih area yang kamu layani" />
            <span className="wiz-hint">Dipakai untuk mencocokkan pencarian peminta dan menghitung jarak.</span>
          </div>
          <div>
            <span className="field-label">Biasanya membalas chat dalam</span>
            <div className="chips-wrap">
              {REPLY.map(([v, l]) => (
                <button key={l} type="button" className={`chip chip-sm ${prof.replyMin === v ? "on" : ""}`} aria-pressed={prof.replyMin === v} onClick={() => setProf({ ...prof, replyMin: v })}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <button className="cta" disabled={busy === "profile" || prof.name.trim().length < 2 || !prof.loc} onClick={saveProfile}>
            {busy === "profile" ? "Menyimpan…" : "Simpan profil & lanjut"}
          </button>
        </section>
      )}

      {/* 3. Cerita bebas → draf */}
      {step === 3 && (
        <section className="wiz-card">
          <div>
            <span className="field-label">Kategori</span>
            <div className="chips-wrap">
              {CATEGORIES.map((c) => (
                <button key={c.code} type="button" className={`chip chip-sm ${form.category === c.code ? "on" : ""}`} aria-pressed={form.category === c.code} onClick={() => up("category", c.code)}>
                  <CatIcon code={c.code} size={14} /> {c.label}
                </button>
              ))}
            </div>
            {isOther && (
              <div className="mt-3 fade-in">
                <label className="block">
                  <span className="field-label">Jasa apa yang kamu tawarkan?</span>
                  <input className="field" value={other} onChange={(e) => setOther(e.target.value)} maxLength={60} placeholder="mis. foto wisuda, titip kucing, servis sepeda" />
                </label>
                {suggested && suggested !== "lainnya" ? (
                  <p className="text-sm mt-2">
                    Sepertinya ini masuk kategori <b>{catLabel(suggested)}</b>.{" "}
                    <button type="button" className="link" onClick={() => up("category", suggested)}>
                      Pakai kategori itu
                    </button>
                  </p>
                ) : (
                  <span className="wiz-hint">Masuk ke judul dan kata kunci layananmu, jadi peminta tetap menemukannya lewat pencarian.</span>
                )}
              </div>
            )}
          </div>
          <label className="block">
            <span className="field-label">Ceritakan jasamu, atau tempel teks promosi lama</span>
            <textarea className="field" value={raw} onChange={(e) => setRaw(e.target.value)} maxLength={1500} placeholder="mis. laundry kiloan 8rb/kg, cuci setrika 2 hari, express 6 jam 12rb, jemput gratis daerah Sekeloa, buka senin-sabtu 8-20" />
            <span className="wiz-hint">Kontak yang terketik otomatis disamarkan dan tidak ikut tersimpan.</span>
          </label>
          <div className="flex flex-wrap gap-2">
            <button className="cta cta-sm" disabled={!raw.trim() || !otherOk || busy === "draft"} onClick={makeDraft}>
              <FileText size={16} />
              <span>{busy === "draft" ? "Menyusun draf…" : "Buat draf"}</span>
            </button>
            <button
              className="btn btn-sm"
              disabled={!form.category || !otherOk}
              onClick={() => {
                withOther();
                go(4);
              }}
            >
              Isi manual
            </button>
          </div>
        </section>
      )}

      {/* 4. Lengkapi isian (knowledge base) */}
      {step === 4 && (
        <section className="wiz-card">
          {mode && (
            <div className="flex items-center gap-2 text-sm muted">
              Draf dari ceritamu <EngineChip mode={mode} /> periksa dulu sebelum lanjut.
            </div>
          )}
          {contacts > 0 && (
            <div className="notice notice-safe">
              <ShieldCheck size={15} className="flex-none" /> {contacts} kontak disamarkan. Peminta menghubungimu lewat chat Oper.
            </div>
          )}
          {questions.length > 0 && (
            <div className="notice notice-info">
              <span>Yang belum disebut di ceritamu: {questions.join(" · ")}</span>
            </div>
          )}

          <div className="chips-wrap">
            {form.category && (
              <span className="pill pill-brand">
                <CatIcon code={form.category} size={12} /> {catLabel(form.category)}
              </span>
            )}
            <button type="button" className="link !text-sm" onClick={() => go(3)}>
              Ganti kategori
            </button>
          </div>

          <label className="block" id="fld-title">
            <span className="field-label">Judul *</span>
            <input className="field" value={form.title} onChange={(e) => up("title", e.target.value)} maxLength={80} placeholder="mis. Laundry kiloan antar-jemput Sekeloa" />
          </label>
          <label className="block" id="fld-description">
            <span className="field-label">Deskripsi</span>
            <textarea className="field !min-h-20" value={form.description} onChange={(e) => up("description", e.target.value)} maxLength={300} />
          </label>

          <div id="fld-areas">
            <span className="field-label">Area layanan *</span>
            <div className="chips-wrap">
              {AREAS.map((a) => {
                const on = form.areas.includes(a.code);
                return (
                  <button key={a.code} type="button" className={`chip chip-sm ${on ? "on" : ""}`} aria-pressed={on} onClick={() => up("areas", on ? form.areas.filter((x) => x !== a.code) : [...form.areas, a.code])}>
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div id="fld-packages">
            <span className="field-label">Paket & tarif *</span>
            <span className="wiz-hint">Dipakai agen untuk menjawab harga, menghitung total, dan &ldquo;paling cepat kapan&rdquo;. Tarif boleh kosong kalau tergantung pesanan.</span>
            <div className="grid gap-3 mt-2">
              {form.packages.map((p, i) => {
                const set = (k: keyof PkgForm, v: string) => up("packages", form.packages.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
                return (
                  <div key={i} className="wiz-pkg">
                    <input className="field field-sm" value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Nama paket, mis. Cuci setrika" />
                    <div className="grid grid-cols-[1fr_96px] gap-2">
                      <input className="field field-sm tabular" inputMode="numeric" value={p.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} placeholder="Tarif (Rp)" />
                      <input className="field field-sm" value={p.unit} onChange={(e) => set("unit", e.target.value)} placeholder="/kg" />
                    </div>
                    <input className="field field-sm" value={p.leadTime} onChange={(e) => set("leadTime", e.target.value)} placeholder="Lama pengerjaan, mis. 2 hari" />
                    <input className="field field-sm" value={p.includes} onChange={(e) => set("includes", e.target.value)} placeholder="Termasuk apa (pisahkan koma), mis. lipat, plastik" />
                    {form.packages.length > 1 && (
                      <button type="button" className="btn btn-sm btn-ghost !justify-start" onClick={() => up("packages", form.packages.filter((_, j) => j !== i))}>
                        <Trash2 size={14} /> Hapus paket
                      </button>
                    )}
                  </div>
                );
              })}
              {form.packages.length < 8 && (
                <button type="button" className="btn btn-sm btn-ghost !justify-start" onClick={() => up("packages", [...form.packages, { ...EMPTY_PKG }])}>
                  <Plus size={14} /> Tambah paket
                </button>
              )}
            </div>
          </div>

          <div id="fld-pickup">
            <span className="field-label">Bisa menjemput / datang ke lokasi? *</span>
            <div className="segmented" role="tablist">
              {(
                [
                  ["yes", "Ya"],
                  ["no", "Tidak"],
                  ["depends", "Tergantung"],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" role="tab" aria-selected={form.pickup === v} onClick={() => up("pickup", v)}>
                  {l}
                </button>
              ))}
            </div>
            {form.pickup === "yes" && (
              <div className="chips-wrap mt-2">
                {form.areas.map((a) => {
                  const on = form.pickupAreas.includes(a);
                  return (
                    <button key={a} type="button" className={`chip chip-sm ${on ? "on" : ""}`} aria-pressed={on} onClick={() => up("pickupAreas", on ? form.pickupAreas.filter((x) => x !== a) : [...form.pickupAreas, a])}>
                      Jemput di {AREAS.find((x) => x.code === a)?.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div id="fld-fees">
            <span className="field-label">Biaya tambahan</span>
            <div className="segmented" role="tablist">
              {(
                [
                  ["unknown", "Belum diisi"],
                  ["none", "Tidak ada"],
                  ["list", "Ada"],
                ] as const
              ).map(([v, l]) => (
                <button key={v} type="button" role="tab" aria-selected={form.feesMode === v} onClick={() => (up("feesMode", v), v === "list" && !form.fees.length && up("fees", [{ name: "", amount: "", condition: "" }]))}>
                  {l}
                </button>
              ))}
            </div>
            <span className="wiz-hint">Agen menghitung total dari tarif + biaya yang kamu sebut. &ldquo;Belum diisi&rdquo; dibaca &ldquo;belum disebut&rdquo;, bukan Rp0.</span>
            {form.feesMode === "list" && (
              <div className="grid gap-2 mt-2">
                {form.fees.map((x, i) => {
                  const set = (k: keyof FeeForm, v: string) => up("fees", form.fees.map((y, j) => (j === i ? { ...y, [k]: v } : y)));
                  return (
                    <div key={i} className="grid grid-cols-[1fr_110px_auto] gap-2">
                      <input className="field field-sm" value={x.name} onChange={(e) => set("name", e.target.value)} placeholder="mis. Jemput di luar Sekeloa" />
                      <input className="field field-sm tabular" inputMode="numeric" value={x.amount} onChange={(e) => set("amount", e.target.value.replace(/\D/g, ""))} placeholder="Rp" />
                      <button type="button" className="icon-btn" aria-label="Hapus biaya" onClick={() => up("fees", form.fees.filter((_, j) => j !== i))}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
                <button type="button" className="btn btn-sm btn-ghost !justify-start" onClick={() => up("fees", [...form.fees, { name: "", amount: "", condition: "" }])}>
                  <Plus size={14} /> Tambah biaya
                </button>
              </div>
            )}
          </div>

          <label className="block" id="fld-min">
            <span className="field-label">Minimal pesanan</span>
            <input className="field" value={form.minOrder} onChange={(e) => up("minOrder", e.target.value)} placeholder="mis. 3 kg" maxLength={60} />
          </label>

          <label className="block" id="fld-schedule">
            <span className="field-label">Jadwal buka</span>
            <input
              className="field"
              value={form.scheduleText}
              onChange={(e) => (up("scheduleText", e.target.value), up("schedule", parseSchedule(e.target.value)))}
              placeholder="mis. senin-sabtu 08-20"
            />
            <span className="wiz-hint">{form.schedule ? `Terbaca: ${scheduleText(form.schedule)}` : "Belum terbaca. Dipakai untuk “buka sekarang” dan “paling cepat kapan”."}</span>
          </label>

          <div id="fld-payment">
            <span className="field-label">Metode bayar</span>
            <div className="chips-wrap">
              {PAYMENTS.map((m) => {
                const on = form.payment.includes(m);
                return (
                  <button key={m} type="button" className={`chip chip-sm ${on ? "on" : ""}`} aria-pressed={on} onClick={() => up("payment", on ? form.payment.filter((x) => x !== m) : [...form.payment, m])}>
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block" id="fld-notServed">
            <span className="field-label">Yang tidak kamu layani</span>
            <input className="field" value={form.notServed} onChange={(e) => up("notServed", e.target.value)} placeholder="pisahkan koma, mis. jas, gaun pengantin" />
            <span className="wiz-hint">Agen tidak akan merekomendasikanmu untuk kebutuhan ini.</span>
          </label>
          <label className="block" id="fld-aliases">
            <span className="field-label">Sebutan lain untuk jasamu</span>
            <input className="field" value={form.aliases} onChange={(e) => up("aliases", e.target.value)} placeholder="pisahkan koma, mis. londri, kiloan, cuci setrika" />
            <span className="wiz-hint">Supaya kamu tetap ditemukan walau peminta menulis dengan kata lain.</span>
          </label>
          <label className="block" id="fld-terms">
            <span className="field-label">Syarat</span>
            <input className="field" value={form.terms} onChange={(e) => up("terms", e.target.value)} placeholder="mis. bayar saat barang diambil" maxLength={200} />
          </label>

          <button className="cta" disabled={!step4Ok} onClick={() => go(5)}>
            Lanjut ke FAQ
          </button>
          {!step4Ok && <p className="footnote">Wajib: judul, minimal satu area, satu paket, dan pilihan jemput/datang.</p>}
        </section>
      )}

      {/* 5. FAQ */}
      {step === 5 && (
        <section className="wiz-card" id="fld-faq">
          <div>
            <h2 className="h2">Pertanyaan yang sering ditanya</h2>
            <p className="text-sm muted mt-1">Jawab sekali di sini, agen yang menjawab untuk semua peminta. Lewati yang tidak relevan.</p>
          </div>
          {[...form.faq.map((f) => f.q), ...suggest.filter((q) => !form.faq.some((f) => f.q === q))].map((q) => {
            const cur = form.faq.find((f) => f.q === q)?.a ?? "";
            return (
              <label key={q} className="block">
                <span className="field-label">{q}</span>
                <textarea
                  className="field !min-h-16"
                  value={cur}
                  maxLength={400}
                  placeholder="Jawabanmu (kosongkan untuk melewati)"
                  onChange={(e) => {
                    const a = e.target.value;
                    up("faq", form.faq.some((f) => f.q === q) ? form.faq.map((f) => (f.q === q ? { q, a } : f)) : [...form.faq, { q, a }]);
                  }}
                />
              </label>
            );
          })}
          <CustomFaq disabled={form.faq.filter((f) => f.a.trim()).length >= 8} onAdd={(q) => up("faq", [...form.faq, { q, a: "" }])} />
          <button className="cta" onClick={() => go(6)}>
            Uji agen
          </button>
        </section>
      )}

      {/* 6. Uji agen + terbit */}
      {step === 6 && (
        <section className="wiz-card">
          <div className="wiz-score">
            <b>
              Agen bisa menjawab {comp.done} dari {comp.total} pertanyaan umum tentang jasamu
            </b>
            <div className="track-bar mt-2" role="progressbar" aria-valuenow={comp.done} aria-valuemin={0} aria-valuemax={comp.total}>
              <span style={{ width: `${(comp.done / comp.total) * 100}%` }} />
            </div>
            {comp.missing.length > 0 && (
              <div className="chips-wrap mt-3">
                {comp.missing.map((f) => (
                  <button key={f} type="button" className="chip chip-sm chip-unknown" onClick={() => go(FIELD_AT[f][0], FIELD_AT[f][1])}>
                    + {FIELD_LABEL[f]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="h2 flex items-center gap-2">
              <MessageSquareText size={17} /> Begini agen menjawab tentang jasamu {preview && <EngineChip mode={preview.mode} />}
            </h2>
            <p className="text-sm muted mt-1">Dijawab hanya dari isianmu. Yang &quot;belum disebut&quot; bisa langsung kamu isi.</p>
          </div>
          {busy === "preview" && !preview && <div className="skeleton h-28" />}
          {preview?.answers.map((x) => (
            <div key={x.q} className={`wiz-qa${x.missing ? " missing" : ""}`}>
              <b className="block text-sm">{x.q}</b>
              <p className="text-base mt-1">{plain(x.a)}</p>
              {x.missing && x.field && (
                <button type="button" className="btn btn-sm mt-2" onClick={() => go(FIELD_AT[x.field!][0], FIELD_AT[x.field!][1])}>
                  Isi sekarang: {x.fieldLabel}
                </button>
              )}
            </div>
          ))}
          <button className="btn btn-sm w-fit" disabled={busy === "preview"} onClick={runPreview}>
            Uji ulang
          </button>

          <button className="cta" disabled={busy === "publish"} onClick={publish}>
            <Send size={17} />
            <span>{busy === "publish" ? "Menyimpan…" : editing ? "Simpan perubahan" : "Terbitkan"}</span>
          </button>
          <p className="footnote">Setelah terbit, jasamu langsung bisa dicari semua orang dan dibaca agen. Bisa diubah atau dijeda kapan saja dari halaman Saya.</p>
        </section>
      )}
    </div>
  );
}

function CustomFaq({ onAdd, disabled }: { onAdd: (q: string) => void; disabled: boolean }) {
  const [q, setQ] = useState("");
  return (
    <div className="grid grid-cols-[1fr_auto] gap-2">
      <input className="field field-sm" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tambah pertanyaan sendiri" maxLength={120} disabled={disabled} />
      <button
        type="button"
        className="btn btn-sm"
        disabled={disabled || q.trim().length < 5}
        onClick={() => {
          onAdd(q.trim());
          setQ("");
        }}
      >
        <Plus size={14} /> Tambah
      </button>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <Wizard />
    </Suspense>
  );
}
