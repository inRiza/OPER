"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Search, ShieldCheck, Store } from "lucide-react";
import type { AreaCode, CategoryCode } from "@oper/be/domain";
import { Logo, Mark } from "@/components/Logo";
import { useStore, type User } from "@/lib/store";
import { RegisterFlow } from "./RegisterFlow";

type Mode = "login" | "register" | "demo";
type Account = Omit<User, "id" | "providerId" | "interests" | "pickupPref" | "loc" | "note"> & { password: string; area: AreaCode };

const DEMO_PASSWORD = "oper2026";
const DEMOS: (Account & { id: string; duty: string })[] = [
  { id: "sari", name: "Sari", email: "sari@demo.oper.id", role: "requester", demo: true, password: DEMO_PASSWORD, area: "sekeloa", duty: "Peminta · penghuni kos baru di Sekeloa" },
  { id: "raka", name: "Raka", email: "raka@demo.oper.id", role: "requester", demo: true, password: DEMO_PASSWORD, area: "dago", duty: "Peminta · butuh tebengan dan servis laptop" },
  { id: "asep", name: "Pak Asep", email: "asep@demo.oper.id", role: "provider", demo: true, password: DEMO_PASSWORD, area: "sekeloa", duty: "Penyedia · angkut & pindahan di Sekeloa" },
  { id: "yati", name: "Bu Yati", email: "yati@demo.oper.id", role: "provider", demo: true, password: DEMO_PASSWORD, area: "sekeloa", duty: "Penyedia baru · coba daftarkan jasa laundry" },
];

type ApiUser = User & { area: AreaCode };
/** Masuk ke server; sesi disimpan di cookie httpOnly. Pendaftaran ada di RegisterFlow. */
async function login(body: Record<string, unknown>): Promise<{ user?: ApiUser; error?: string }> {
  try {
    const r = await fetch(`/api/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return await r.json();
  } catch {
    return { error: "Tidak bisa terhubung ke server Oper. Coba lagi." };
  }
}

const input = "mt-1.5 block min-h-11 w-full rounded-md border bg-white px-3.5 text-[15px] text-ink outline-none placeholder:text-muted-2 focus:border-brand focus:ring-2 focus:ring-brand/15";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const { signIn, ready, user } = useStore();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "daftar" ? "register" : params.get("mode") === "demo" ? "demo" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const auto = useRef(false);

  /** `firstService` = penyedia yang baru daftar: langsung isi layanan pertama dengan jenis jasa yang dipilih. */
  const enter = (u: ApiUser, firstService?: CategoryCode | null, other?: string) => {
    setBusy("form");
    signIn({ id: u.id, name: u.name, email: u.email, role: u.role, demo: u.demo, providerId: u.providerId, interests: u.interests ?? [], pickupPref: u.pickupPref ?? null, loc: u.loc ?? null, note: u.note ?? null }, u.area);
    const fresh =
      u.role === "provider" && (!u.providerId || firstService !== undefined) ? `/me/services/new${firstService ? `?cat=${firstService}${other ? `&jenis=${encodeURIComponent(other)}` : ""}` : ""}` : u.role === "provider" ? "/feed" : "/beranda";
    const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/masuk") ? next : fresh;
    setTimeout(() => router.replace(safe), 300);
  };
  const go = async (acc: Pick<Account, "email" | "password">, who: string) => {
    setBusy(who);
    const res = await login({ email: acc.email, password: acc.password });
    if (!res.user) {
      setBusy(null);
      return setError(res.error ?? "Gagal masuk.");
    }
    enter(res.user);
  };

  useEffect(() => {
    const d = params.get("demo");
    if (!ready || auto.current) return;
    const acc = DEMOS.find((x) => x.id === d);
    if (acc) {
      auto.current = true;
      go(acc, acc.id);
    } else if (user && !busy) router.replace(user.role === "provider" ? "/feed" : "/beranda");
  });

  const submitLogin = () => {
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Format email belum benar.");
    if (!password) return setError("Isi kata sandi.");
    go({ email: email.trim(), password }, "form");
  };

  const switchMode = (m: Mode) => {
    setMode(m);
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

      <div className={`mx-auto flex w-full ${mode === "register" && !busy ? "max-w-md" : "max-w-sm"} flex-1 flex-col justify-center py-12`}>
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
            <p className="mt-2 text-[14.5px] text-muted">Pilih akun demo. Akun dan layanan tersimpan di server Oper; penyedia contoh tanpa akun dibalas simulasi.</p>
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
        ) : mode === "register" ? (
          <>
            <RegisterFlow onDone={(u, cat, other) => enter(u, cat, other)} />
            <p className="mt-6 text-center text-[13.5px] text-muted">
              Sudah punya akun?{" "}
              <button className="font-medium text-brand hover:underline" onClick={() => switchMode("login")}>
                Masuk
              </button>
            </p>
          </>
        ) : (
          <div className="lp-enter mt-8" key="login">
            <h1 className="text-[30px] font-semibold tracking-tight">Selamat datang lagi</h1>
            <p className="mt-2 text-[14.5px] text-muted">Masuk untuk melanjutkan chat dan pekerjaanmu.</p>
            <form
              noValidate
              className="mt-6 flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                submitLogin();
              }}
            >
              <label className="text-[14px] font-medium">
                Email
                <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={`${input} ${error ? "border-danger" : "border-line-strong"}`} />
              </label>
              <label className="text-[14px] font-medium">
                Kata sandi
                <span className="relative block">
                  <input type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Kata sandimu" className={`${input} pr-11 ${error ? "border-danger" : "border-line-strong"}`} />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted hover:text-ink">
                    {show ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
              {error && (
                <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[14px] text-danger">
                  {error}
                </p>
              )}
              <button disabled={!email || !password} className="group mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand px-4 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-lo disabled:opacity-50">
                Masuk
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>
            <p className="mt-6 text-center text-[13.5px] text-muted">
              Belum punya akun?{" "}
              <button className="font-medium text-brand hover:underline" onClick={() => switchMode("register")}>
                Daftar
              </button>
            </p>
          </div>
        )}
      </div>

      <p className="flex items-center gap-1.5 text-[12.5px] text-muted">
        <ShieldCheck size={14} /> Akun tersimpan di server Oper dengan kata sandi terenkripsi. Versi pilot menambah email OTP dan verifikasi nomor HP.
      </p>
    </section>
  );
}
