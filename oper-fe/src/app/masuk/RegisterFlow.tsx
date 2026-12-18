"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock, Eye, EyeOff, HelpCircle, Search, Store, Timer, Zap } from "lucide-react";
import { CATEGORIES, MAIN_CATEGORIES, areaOf, catLabel, type AreaCode, type CategoryCode, type LatLng } from "@oper/be/domain";
import { parseQuery } from "@oper/be/agent/parse";
import { LocationPicker } from "@/components/LocationPicker";
import { AREA_OPTIONS, MultiSelect, PICKUP_OPTIONS, Select, type SelectOption } from "@/components/Select";
import type { Role, User } from "@/lib/store";

export type RegisteredUser = User & { area: AreaCode };

const REPLY: SelectOption<number | null>[] = [
  { value: 15, label: "Kurang dari 15 menit", hint: "Ditampilkan sebagai “balas ±15 mnt” di profilmu", icon: <Zap size={15} /> },
  { value: 60, label: "Kurang dari 1 jam", icon: <Timer size={15} /> },
  { value: 240, label: "Di hari yang sama", icon: <Clock size={15} /> },
  { value: null, label: "Belum tahu", hint: "Bisa diisi nanti dari halaman Saya", icon: <HelpCircle size={15} /> },
];


const ROLES = [
  ["requester", "Cari jasa", "Aku butuh bantuan: laundry, angkut, servis, les, dan lainnya.", Search],
  ["provider", "Tawarkan jasa", "Aku punya keahlian atau usaha kecil dan mau dapat pelanggan sekitar.", Store],
] as const;

const input = "mt-1.5 block min-h-11 w-full rounded-md border border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-muted-2 focus:border-brand focus:ring-2 focus:ring-brand/15";

/** Langkah kedua berbeda per peran; isinya langsung dipakai agen. */
const STEP2: Record<Role, { label: string; title: string; sub: string }> = {
  requester: { label: "Kebutuhan", title: "Apa yang biasanya kamu butuhkan?", sub: "Agen Cari memakai ini untuk mulai mencari dari areamu dan mengurutkan hasil yang paling pas." },
  provider: { label: "Usaha", title: "Ceritakan usahamu", sub: "Ini profil yang dibaca agen saat merekomendasikan jasamu. Detail tarif dan FAQ diisi setelah akun jadi." },
};

/**
 * Daftar akun Oper: pilih peran → kebutuhan/usaha → akun.
 * Semua dikirim sekali ke /api/auth/register; server membuat akun (dan profil penyedia) dalam satu transaksi.
 */
export function RegisterFlow({ onDone }: { onDone: (u: RegisteredUser, category: CategoryCode | null, other?: string) => void }) {
  const [step, setStepRaw] = useState<1 | 2 | 3>(1);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const setStep = (n: 1 | 2 | 3) => {
    setDir(n > step ? "fwd" : "back");
    setStepRaw(n);
  };
  const [role, setRole] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Peminta
  // Titik di peta; area Oper mengikuti titik terdekat.
  const [loc, setLoc] = useState<LatLng | null>(null);
  const [interests, setInterests] = useState<CategoryCode[]>([]);
  const [pickupPref, setPickupPref] = useState<boolean | null | undefined>(undefined);
  // Deskripsi kebutuhan dengan kata-kata sendiri, pelengkap pilihan kategori (opsional).
  const [note, setNote] = useState("");
  // Penyedia
  const [biz, setBiz] = useState("");
  const [category, setCategory] = useState<CategoryCode | null>(null);
  // "Jasa lainnya": penyedia menulis sendiri jasanya.
  const [other, setOther] = useState("");
  const [bizLoc, setBizLoc] = useState<LatLng | null>(null);
  const baseArea: AreaCode | null = bizLoc ? areaOf(bizLoc).area : null;
  const [areas, setAreas] = useState<AreaCode[]>([]);
  const [replyMin, setReplyMin] = useState<number | null | undefined>(undefined);
  const [consent, setConsent] = useState(false);
  // Akun
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const otherOk = category !== "lainnya" || other.trim().length >= 3;
  // Saran kategori bila "jasa lainnya" ternyata masuk kategori yang ada (mis. "cuci sepatu" → Laundry).
  const suggested = category === "lainnya" && other.trim().length >= 3 ? parseQuery(other).category : null;
  const step2Ok = role === "requester" ? !!loc : biz.trim().length >= 2 && !!category && otherOk && !!bizLoc && consent;
  const toggle = <T,>(list: T[], v: T, max = 99) => (list.includes(v) ? list.filter((x) => x !== v) : list.length >= max ? list : [...list, v]);

  const next = () => {
    setError(null);
    if (step === 1) return role && setStep(2);
    if (step === 2) {
      if (role === "requester" && !loc) return setError("Tandai lokasimu di peta.");
      if (role === "provider") {
        if (biz.trim().length < 2) return setError("Tulis nama usaha atau nama tampil minimal 2 huruf.");
        if (!category) return setError("Pilih jenis jasa utamamu.");
        if (!otherOk) return setError("Tulis jasa yang kamu tawarkan, minimal 3 huruf.");
        if (!bizLoc) return setError("Tandai lokasi usahamu di peta.");
        if (!consent) return setError("Setujui dulu bahwa profil dan layananmu tampil publik di Oper.");
      }
      return setStep(3);
    }
    submit();
  };

  const submit = async () => {
    if (name.trim().length < 2) return setError("Tulis namamu minimal 2 huruf.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Format email belum benar.");
    if (password.length < 8) return setError("Kata sandi minimal 8 karakter.");
    setBusy(true);
    const payload =
      role === "requester"
        ? { role, name: name.trim(), email: email.trim(), password, needs: { loc, interests, pickupPref: pickupPref ?? null, note: note.trim() || null } }
        : { role, name: name.trim(), email: email.trim(), password, provider: { name: biz.trim(), loc: bizLoc, areas, replyMin: replyMin ?? null, consent } };
    try {
      const r = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const d = (await r.json()) as { user?: RegisteredUser; error?: string; field?: string };
      if (!r.ok || !d.user) {
        setBusy(false);
        setError(d.error ?? "Gagal mendaftar.");
        if (d.field === "role") setStep(1);
        else if (["area", "baseArea", "consent", "note"].includes(d.field ?? "") || (d.field === "name" && /tampil/.test(d.error ?? ""))) setStep(2);
        return;
      }
      onDone(d.user, role === "provider" ? category : null, role === "provider" && category === "lainnya" ? other.trim() : undefined);
    } catch {
      setBusy(false);
      setError("Tidak bisa terhubung ke server Oper. Coba lagi.");
    }
  };

  const labels = ["Peran", role ? STEP2[role].label : "Kebutuhan", "Akun"];
  const title = step === 1 ? "Mau pakai Oper untuk apa?" : step === 2 ? STEP2[role!].title : "Terakhir, buat akunmu";
  const sub = step === 1 ? "Pilih satu dulu. Satu akun nanti tetap bisa mencari jasa maupun menawarkan jasa." : step === 2 ? STEP2[role!].sub : "Nama tampil dan email untuk masuk. Oper tidak meminta KTP, status, atau institusi.";

  return (
    <div className="lp-enter mt-8">
      <ol className="reg-steps" aria-label="Langkah pendaftaran" style={{ ["--reg-progress" as string]: `${((step - 1) / 2) * 100}%` }}>
        <span className="reg-track" aria-hidden>
          <span className="reg-fill" />
        </span>
        {labels.map((l, i) => {
          const n = i + 1;
          const state = n < step ? "done" : n === step ? "current" : "next";
          return (
            <li key={n} className="reg-step" data-state={state} aria-current={state === "current" ? "step" : undefined}>
              <span className="reg-dot">{state === "done" ? <Check size={16} strokeWidth={3} /> : n}</span>
              <span className="reg-lbl">{l}</span>
            </li>
          );
        })}
      </ol>

      <div key={step} className={dir === "fwd" ? "reg-pane-fwd" : "reg-pane-back"}>
      <h1 className="mt-7 text-[28px] font-semibold leading-tight tracking-tight">{title}</h1>
      <p className="mt-2 text-[14.5px] text-muted">{sub}</p>

      <form
        noValidate
        className="mt-6 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        {step === 1 && (
          <div className="grid gap-2.5" role="radiogroup" aria-label="Peran">
            {ROLES.map(([r, t, d, I]) => (
              <button type="button" key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${role === r ? "border-brand bg-brand-soft" : "border-line hover:border-line-strong"}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${role === r ? "bg-white text-brand" : "bg-subtle text-muted"}`}>
                  <I size={19} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold">{t}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">{d}</span>
                </span>
                <span className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${role === r ? "border-brand bg-brand text-white" : "border-line-strong"}`}>{role === r && <Check size={12} strokeWidth={3} />}</span>
              </button>
            ))}
          </div>
        )}

        {step === 2 && role === "requester" && (
          <>
            <div>
              <span className="field-label">Kamu tinggal di mana?</span>
              <LocationPicker value={loc} onChange={setLoc} label="Lokasi tempat tinggal" />
              <span className="wiz-hint">Dipakai untuk menghitung jarak ke penyedia. Titikmu tidak ditampilkan ke siapa pun.</span>
            </div>
            <div>
              <span className="field-label">Biasanya butuh bantuan apa? (opsional, maks. 5)</span>
              <div className="reg-cats">
                {MAIN_CATEGORIES.map((c) => {
                  const on = interests.includes(c.code);
                  return (
                    <button key={c.code} type="button" aria-pressed={on} className="reg-cat" onClick={() => setInterests((l) => toggle(l, c.code, 5))}>
                      <span className="cat-ico cat-ico-3d">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/icons3d/${c.code}.webp`} alt="" width={30} height={30} />
                        {on && (
                          <span className="reg-cat-check">
                            <Check size={11} strokeWidth={3} />
                          </span>
                        )}
                      </span>
                      <span>{c.label.split(/[ /]/)[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="block">
              <span className="field-label">Ceritakan kebutuhanmu (opsional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={200}
                rows={3}
                placeholder="mis. sering butuh angkut barang kos tiap akhir semester, atau servis laptop yang bisa ditunggu"
                className="mt-1.5 block min-h-20 w-full resize-none rounded-md border border-line-strong bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-ink outline-none placeholder:text-muted-2 focus:border-brand focus:ring-2 focus:ring-brand/15"
              />
              <div className="flex justify-between gap-3">
                <span className="wiz-hint">Boleh untuk hal yang tidak ada di pilihan di atas.</span>
                <span className="wiz-hint shrink-0 tabular-nums">{note.length}/200</span>
              </div>
            </label>
            <div>
              <span className="field-label">Kalau bisa, kamu lebih suka…</span>
              <Select label="Preferensi antar-jemput" value={pickupPref} options={PICKUP_OPTIONS} onChange={setPickupPref} placeholder="Pilih preferensi (opsional)" />
            </div>
          </>
        )}

        {step === 2 && role === "provider" && (
          <>
            <label className="block">
              <span className="field-label">Nama usaha atau nama tampil</span>
              <input value={biz} onChange={(e) => setBiz(e.target.value)} placeholder="mis. Laundry Bu Yati" maxLength={60} className={input.replace("mt-1.5 ", "")} />
              <span className="wiz-hint">Dipakai agen saat menyebut jasamu. Tanpa nomor HP atau tautan: peminta menghubungimu lewat chat Oper.</span>
            </label>
            <div>
              <span className="field-label">Jasa utamamu</span>
              <div className="reg-cats">
                {CATEGORIES.map((c) => (
                  <button key={c.code} type="button" aria-pressed={category === c.code} className="reg-cat" onClick={() => setCategory(c.code)}>
                    <span className="cat-ico cat-ico-3d">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/icons3d/${c.code}.webp`} alt="" width={30} height={30} />
                      {category === c.code && (
                        <span className="reg-cat-check">
                          <Check size={11} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span>{c.code === "lainnya" ? "Lainnya" : c.label.split(/[ /]/)[0]}</span>
                  </button>
                ))}
              </div>
              {category === "lainnya" ? (
                <div className="reg-other fade-in">
                  <label className="block">
                    <span className="field-label">Jasa apa yang kamu tawarkan?</span>
                    <input value={other} onChange={(e) => setOther(e.target.value)} placeholder="mis. foto wisuda, titip kucing, servis sepeda" maxLength={60} className={input.replace("mt-1.5 ", "")} autoFocus />
                  </label>
                  {suggested && suggested !== "lainnya" ? (
                    <p className="text-[13px] mt-2">
                      Sepertinya ini masuk kategori <b>{catLabel(suggested)}</b>.{" "}
                      <button type="button" className="link" onClick={() => setCategory(suggested)}>
                        Pakai kategori itu
                      </button>
                    </p>
                  ) : (
                    <span className="wiz-hint">Ditulis di judul dan kata kunci layananmu, jadi peminta tetap bisa menemukannya lewat pencarian.</span>
                  )}
                </div>
              ) : (
                <span className="wiz-hint">Tidak ada di daftar? Pilih &ldquo;Jasa lainnya&rdquo; lalu tulis jasamu sendiri.</span>
              )}
            </div>
            <div>
              <span className="field-label">Lokasi usahamu</span>
              <LocationPicker
                value={bizLoc}
                onChange={(p) => {
                  setBizLoc(p);
                  const a = areaOf(p).area;
                  setAreas((l) => (l.includes(a) ? l : [a, ...l]));
                }}
                label="Lokasi usaha"
              />
              <span className="wiz-hint">Tampil di peta peminta sebagai titik perkiraan (dibulatkan ±100 m), bukan alamat persis.</span>
            </div>
            <div>
              <span className="field-label">Area yang kamu layani</span>
              <MultiSelect label="Area yang kamu layani" value={areas} options={AREA_OPTIONS} onChange={setAreas} locked={baseArea ? [baseArea] : []} placeholder="Pilih area yang kamu layani" />
              <span className="wiz-hint">Agen mencocokkan pencarian peminta dan menghitung jarak dari sini.</span>
            </div>
            <div>
              <span className="field-label">Biasanya membalas chat dalam</span>
              <Select label="Waktu balas chat" value={replyMin} options={REPLY} onChange={setReplyMin} placeholder="Pilih perkiraan waktu balas" />
              <span className="wiz-hint">Ditampilkan di profilmu supaya peminta tahu kapan bisa dapat jawaban.</span>
            </div>
            <label className="flex items-start gap-2.5 rounded-lg border border-line p-3 text-[13.5px] leading-snug">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[var(--brand)]" />
              <span>Profil dan layananku boleh tampil publik di Oper dan dibaca agen untuk menjawab calon pelanggan. Semua percakapan lewat chat Oper.</span>
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <label className="text-[14px] font-medium">
              {role === "provider" ? "Namamu" : "Nama tampilan"}
              <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={role === "provider" ? "mis. Yati" : "mis. Sari"} maxLength={40} className={input} autoFocus />
            </label>
            <label className="text-[14px] font-medium">
              Email
              <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={input} />
            </label>
            <label className="text-[14px] font-medium">
              Kata sandi
              <span className="relative block">
                <input type={show ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" className={`${input} pr-11`} />
                <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink">
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>
          </>
        )}

        {error && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[14px] text-danger">
            {error}
          </p>
        )}

        <div className="mt-1 flex gap-2">
          {step > 1 && (
            <button type="button" onClick={() => {
                setError(null);
                setStep((step - 1) as 1 | 2);
              }} className="inline-flex min-h-11 items-center justify-center gap-1 rounded-md border border-line-strong px-4 text-[14.5px] font-medium hover:bg-subtle">
              <ArrowLeft size={15} /> Kembali
            </button>
          )}
          <button disabled={busy || (step === 1 ? !role : step === 2 ? !step2Ok : !name || !email || !password)} className="group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-brand px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-lo disabled:opacity-50">
            {busy ? "Membuat akun…" : step < 3 ? "Lanjut" : role === "provider" ? "Buat akun & isi layanan" : "Buat akun & mulai"}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
