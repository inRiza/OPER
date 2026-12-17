import type { Metadata } from "next";
import { Suspense } from "react";
import { Mark } from "@/components/Logo";
import { Blueprint } from "@/components/landing/Blueprint";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk ke Oper" };

const POINTS = ["Jasa di sekitarmu dengan tarif, jadwal, dan area dalam format seragam", "Kesepakatan tercatat lewat kartu kebutuhan dan kartu penawaran", "Agen Cari menanyakan ke beberapa penyedia sekaligus, atau posting kebutuhanmu"];

export default function LoginPage() {
  return (
    <main className="lp grid min-h-dvh bg-white lg:grid-cols-2">
      <Suspense>
        <LoginForm />
      </Suspense>
      <aside className="relative hidden overflow-hidden bg-hero lg:m-3 lg:flex lg:items-center lg:justify-center lg:rounded-2xl lg:p-12 xl:p-16">
        <Blueprint className="opacity-60 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#048a24] opacity-30 blur-3xl" />
        <div className="relative mx-auto max-w-md px-4 text-center text-white">
          <p className="text-balance text-[30px] font-semibold leading-snug tracking-tight xl:text-[36px]">
            Oper kebutuhanmu ke orang yang bisa membantu, lewat{" "}
            <span className="inline-flex items-center gap-2 whitespace-nowrap align-middle">
              <Mark size={36} />
              <span>oper</span>
            </span>
          </p>
          <ul className="mx-auto mt-10 max-w-sm space-y-3 text-left text-[14.5px] text-white/80">
            {POINTS.map((t) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" />
                {t}
              </li>
            ))}
          </ul>
          <div className="lp-float mx-auto mt-12 w-[280px] rounded-xl border border-white/15 bg-white/[0.06] p-4 text-left backdrop-blur">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-lime/80">Kartu penawaran</p>
            <p className="mt-2 text-[26px] font-semibold tracking-tight">Rp120.000</p>
            <p className="text-[13px] text-white/60">Angkut lemari · Sabtu 08.30 · 1 helper</p>
            <div className="mt-3 flex gap-2">
              <span className="rounded-md border border-white/20 px-3 py-1.5 text-[12px] text-white/70">Tolak</span>
              <span className="rounded-md bg-lime px-3 py-1.5 text-[12px] font-semibold text-hero">Terima penawaran</span>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}
