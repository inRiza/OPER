"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Search, ShieldCheck, Store } from "lucide-react";
import { AREAS, type AreaCode } from "@oper/be/domain";
import { Logo, Mark } from "@/components/Logo";
import { useStore, type Role, type User } from "@/lib/store";

type Mode = "login" | "register" | "demo";
type Account = User & { password: string; area: AreaCode };

const DEMO_PASSWORD = "oper2026";
const DEMOS: (Account & { id: string; duty: string })[] = [
  { id: "sari", name: "Sari", email: "sari@demo.oper.id", role: "requester", demo: true, password: DEMO_PASSWORD, area: "sekeloa", duty: "Peminta · penghuni kos baru di Sekeloa" },
  { id: "raka", name: "Raka", email: "raka@demo.oper.id", role: "requester", demo: true, password: DEMO_PASSWORD, area: "dago", duty: "Peminta · butuh tebengan dan servis laptop" },
  { id: "asep", name: "Pak Asep", email: "asep@demo.oper.id", role: "provider", demo: true, password: DEMO_PASSWORD, area: "sekeloa", duty: "Penyedia · angkut & pindahan di Sekeloa" },
];
const ACCOUNTS_KEY = "oper:accounts";

const input = "mt-1.5 block min-h-11 w-full rounded-md border bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-muted-2 focus:border-brand focus:ring-2 focus:ring-brand/15";

function readAccounts(): Account[] {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]") as Account[];
  } catch {
    return [];
  }
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const { signIn, ready, user } = useStore();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "daftar" ? "register" : params.get("mode") === "demo" ? "demo" : "login");
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [role, setRole] = useState<Role>("requester");
  const [area, setArea] = useState<AreaCode>("sekeloa");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const auto = useRef(false);

  const go = (acc: Account, who: string) => {
    setBusy(who);
    signIn({ name: acc.name, email: acc.email, role: acc.role, demo: acc.demo }, acc.area);
    const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/masuk") ? next : acc.role === "provider" ? "/feed" : "/beranda";
    setTimeout(() => router.replace(safe), 450);
  };

  useEffect(() => {
    const d = params.get("demo");
    if (!ready || auto.current) return;
    const acc = DEMOS.find((x) => x.id === d);
    if (acc) {
      auto.current = true;
      setTimeout(() => go(acc, acc.id), 0);
    } else if (user && !busy) router.replace(user.role === "provider" ? "/feed" : "/beranda");
  });

  const submitLogin = () => {
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Format email belum benar.");
    const acc = [...DEMOS, ...readAccounts()].find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!acc || acc.password !== password) return setError("Email dan kata sandi tidak cocok dengan akun Oper.");
    go(acc, "form");
  };

  const submitRegister = () => {
    setError(null);
    if (step === 1) {
      if (name.trim().length < 2) return setError("Tulis nama tampilan minimal 2 huruf.");
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Format email belum benar.");
      if (password.length < 8) return setError("Kata sandi minimal 8 karakter.");
      if ([...DEMOS, ...readAccounts()].some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) return setError("Email ini sudah terdaftar. Silakan masuk.");
      return setStep(2);
    }
    const acc: Account = { name: name.trim(), email: email.trim(), password, role, area, demo: false };
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...readAccounts(), acc]));
    } catch {}
    go(acc, "form");
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setStep(1);
    setError(null);
  };

  const TABS: [Mode, string][] = [
    ["login", "Masuk"],
    ["register", "Daftar"],
    ["demo", "Coba demo"],
  ];

  return (
    <section className="flex flex-col px-6 py-6 sm:px-10 lg:px-16">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label="Kembali ke halaman utama Oper" className="w-fit">
          <Logo size={30} />
        </Link>
        <Link href="/" className="inline-flex items-center gap-1 text-[13.5px] text-muted hover:text-ink">
          <ArrowLeft size={15} /> Halaman utama
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
        <div className={`grid grid-cols-3 gap-1 rounded-lg bg-subtle p-1 ${busy ? "hidden" : ""}`} role="tablist" aria-label="Cara masuk">
          {TABS.map(([m, l]) => (
            <button key={m} role="tab" aria-selected={mode === m} onClick={() => switchMode(m)} className={`min-h-9 rounded-md text-[13.5px] font-medium transition-colors ${mode === m ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
              {l}
            </button>
          ))}
        </div>

        {busy ? (
          <div className="mt-16 flex flex-col items-center gap-4 text-center" role="status" aria-live="polite">
            <Mark size={52} live />
            <p className="text-[15px] font-medium">Membuka Oper…</p>
          </div>
        ) : mode === "demo" ? (
          <div className="lp-enter mt-8">
            <h1 className="text-[30px] font-semibold tracking-tight">Coba tanpa daftar</h1>
            <p className="mt-2 text-[14.5px] text-muted">Pilih akun demo. Data penyedia adalah simulasi dan tersimpan hanya di perangkat ini.</p>
            <ul className="mt-6 grid gap-2">
              {DEMOS.map((a) => (
                <li key={a.id}>
                  <button onClick={() => go(a, a.id)} className="group flex w-full items-center gap-3 rounded-lg border border-line px-3.5 py-3 text-left transition-colors hover:border-brand hover:bg-brand-soft">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-subtle text-[13px] font-semibold text-muted group-hover:bg-white group-hover:text-brand">
                      {a.role === "provider" ? <Store size={17} /> : <Search size={17} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-medium">{a.name}</span>
                      <span className="block text-[12.5px] text-muted">{a.duty}</span>
                    </span>
                    <ArrowRight size={16} className="text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] text-muted">
              Atau masuk lewat tab Masuk dengan email di atas dan kata sandi <span className="font-mono text-ink">{DEMO_PASSWORD}</span>.
            </p>
          </div>
        ) : (
          <div className="lp-enter mt-8" key={`${mode}-${step}`}>
            <h1 className="text-[30px] font-semibold tracking-tight">{mode === "login" ? "Selamat datang lagi" : step === 1 ? "Buat akun Oper" : "Sedikit lagi"}</h1>
            <p className="mt-2 text-[14.5px] text-muted">
              {mode === "login" ? "Masuk untuk melanjutkan chat dan pekerjaanmu." : step === 1 ? "Satu akun untuk mencari jasa maupun menawarkan jasa." : "Pilih cara utama kamu memakai Oper. Bisa diganti kapan saja."}
            </p>
            {mode === "register" && (
              <ol className="mt-5 flex items-center gap-2" aria-label="Langkah pendaftaran">
                {[1, 2].map((n) => (
                  <li key={n} className="flex flex-1 items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono text-[12px] ${n < step ? "border-brand bg-brand text-white" : n === step ? "border-brand bg-white text-brand shadow-[0_0_0_4px_var(--brand-soft)]" : "border-line text-muted"}`}>{n}</span>
                    <span className={`text-[12.5px] ${n === step ? "text-ink" : "text-muted"}`}>{n === 1 ? "Akun" : "Peran & area"}</span>
                    {n === 1 && <span className={`h-px flex-1 ${step > 1 ? "bg-brand" : "bg-line"}`} />}
                  </li>
                ))}
              </ol>
            )}
            <form
              noValidate
              className="mt-6 flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (mode === "login") submitLogin();
                else submitRegister();
              }}
            >
              {(mode === "login" || step === 1) && (
                <>
                  {mode === "register" && (
                    <label className="text-[14px] font-medium">
                      Nama tampilan
                      <input autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Sari" maxLength={40} className={`${input} ${error ? "border-danger" : "border-line-strong"}`} />
                    </label>
                  )}
                  <label className="text-[14px] font-medium">
                    Email
                    <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={`${input} ${error ? "border-danger" : "border-line-strong"}`} />
                  </label>
                  <label className="text-[14px] font-medium">
                    Kata sandi
                    <span className="relative block">
                      <input type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "login" ? "Kata sandimu" : "Minimal 8 karakter"} className={`${input} pr-11 ${error ? "border-danger" : "border-line-strong"}`} />
                      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink">
                        {show ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </span>
                  </label>
                </>
              )}
              {mode === "register" && step === 2 && (
                <>
                  <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Peran utama">
                    {(
                      [
                        ["requester", "Cari jasa", "Saya butuh bantuan", Search],
                        ["provider", "Tawarkan jasa", "Saya punya keahlian", Store],
                      ] as const
                    ).map(([r, t, d, I]) => (
                      <button type="button" key={r} role="radio" aria-checked={role === r} onClick={() => setRole(r)} className={`rounded-lg border p-3.5 text-left transition-colors ${role === r ? "border-brand bg-brand-soft" : "border-line hover:border-line-strong"}`}>
                        <I size={20} className={role === r ? "text-brand" : "text-muted"} />
                        <span className="mt-2 block text-[14.5px] font-semibold">{t}</span>
                        <span className="block text-[12.5px] text-muted">{d}</span>
                      </button>
                    ))}
                  </div>
                  <label className="text-[14px] font-medium">
                    Area utama
                    <select value={area} onChange={(e) => setArea(e.target.value as AreaCode)} className={`${input} border-line-strong`}>
                      {AREAS.map((a) => (
                        <option key={a.code} value={a.code}>
                          {a.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="text-[12.5px] text-muted">Lokasi cukup tingkat area. Oper tidak meminta KTP, status, atau institusi.</p>
                </>
              )}
              {error && (
                <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[14px] text-danger">
                  {error}
                </p>
              )}
              <div className="mt-2 flex gap-2">
                {mode === "register" && step === 2 && (
                  <button type="button" onClick={() => setStep(1)} className="inline-flex min-h-11 items-center justify-center rounded-md border border-line-strong px-4 text-[14.5px] font-medium hover:bg-subtle">
                    Kembali
                  </button>
                )}
                <button disabled={mode === "login" ? !email || !password : step === 1 ? !name || !email || !password : false} className="group inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md bg-brand px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-lo disabled:opacity-50">
                  {mode === "login" ? "Masuk" : step === 1 ? "Lanjut" : "Buat akun & masuk"}
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </form>
            <p className="mt-6 text-center text-[13.5px] text-muted">
              {mode === "login" ? "Belum punya akun? " : "Sudah punya akun? "}
              <button className="font-medium text-brand hover:underline" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
                {mode === "login" ? "Daftar" : "Masuk"}
              </button>
              <span className="mx-2 text-line-strong">·</span>
              <button className="font-medium text-brand hover:underline" onClick={() => switchMode("demo")}>
                Coba demo
              </button>
            </p>
          </div>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[12.5px] text-muted">
        <ShieldCheck size={14} /> Prototipe: akun tersimpan di perangkat ini. Versi pilot memakai email OTP dan verifikasi nomor HP.
      </p>
    </section>
  );
}
