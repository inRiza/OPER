"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";

export const NAV_LINKS = [
  { href: "#masalah", label: "Masalah" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#fitur", label: "Fitur" },
  { href: "#kepercayaan", label: "Kepercayaan" },
  { href: "#faq", label: "FAQ" },
];

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} data-shown={shown ? "" : undefined} className={`lp-reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

export function AnnouncementBar() {
  return (
    <div className="relative z-50 bg-hero-deep text-white">
      <div className="flex min-h-10 items-center justify-center gap-3 px-4 py-2 text-[13.5px]">
        <span className="hidden sm:inline text-white/80">Prototipe Oper untuk STACK 2026 · Case 2: Stronger Communities and Everyday Services</span>
        <span className="sm:hidden text-white/80">Prototipe STACK 2026</span>
        <span aria-hidden className="h-4 w-px bg-white/25" />
        <Link href="/masuk?mode=demo" className="group inline-flex items-center gap-1 whitespace-nowrap font-medium text-lime hover:text-white">
          Coba demo <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

const navItem = "relative inline-flex min-h-10 items-center rounded-md px-3 text-[14px] font-medium transition-colors";

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    const ids = NAV_LINKS.map((l) => l.href.slice(1));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", on);
      io.disconnect();
    };
  }, []);

  const solid = scrolled || open;
  return (
    <header className={`sticky top-0 z-40 ${solid ? "px-2 pb-2 pt-3 sm:px-3" : "h-[4.5rem]"}`}>
      <div className={`relative mx-auto flex items-center gap-6 transition-[max-width,height,background-color,border-radius,box-shadow,padding] duration-500 ease-out ${solid ? "h-14 w-full max-w-[1120px] overflow-hidden rounded-[12px] border border-line bg-white/95 px-4 shadow-[0_12px_40px_-12px_rgba(7,21,13,0.28)] backdrop-blur sm:px-5" : "h-[4.5rem] w-full max-w-[1440px] bg-transparent px-5 sm:px-8 lg:px-12"}`}>
        <Link href="/" aria-label="Oper, halaman utama" className="shrink-0">
          <Logo size={30} light={!solid} />
        </Link>
        <nav aria-label="Halaman" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((l) => {
            const on = current === l.href;
            return (
              <a key={l.href} href={l.href} aria-current={on ? "location" : undefined} className={`${navItem} ${solid ? (on ? "bg-brand-soft text-brand-lo" : "text-ink/75 hover:bg-black/5 hover:text-ink") : on ? "bg-white/15 text-white" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
                {l.label}
              </a>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/masuk" className={`hidden min-h-10 items-center rounded-md px-4 text-[14px] font-medium transition-colors sm:inline-flex ${solid ? "text-ink hover:bg-black/5" : "text-white hover:bg-white/10"}`}>
            Masuk
          </Link>
          <Link href="/masuk?mode=daftar" className={`hidden min-h-10 items-center gap-1.5 rounded-md px-4 text-[14px] font-semibold transition-colors sm:inline-flex ${solid ? "bg-brand text-white hover:bg-brand-lo" : "bg-lime text-hero hover:bg-white"}`}>
            Daftar gratis
          </Link>
          <button type="button" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={`inline-flex h-10 w-10 items-center justify-center rounded-md lg:hidden ${solid ? "text-ink" : "text-white"}`}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {solid && <span aria-hidden className="absolute bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-brand to-lime" style={{ width: "100%", transform: `scaleX(${progress})` }} />}
      </div>
      {open && (
        <nav aria-label="Menu" className="lp-enter absolute inset-x-4 top-full mt-1 rounded-[12px] border border-line bg-white px-3 pb-3 pt-2 shadow-lg lg:hidden">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-md px-3 text-[15px] font-medium text-ink hover:bg-subtle">
              {l.label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href="/masuk" className="inline-flex min-h-11 items-center justify-center rounded-md border border-line-strong text-[14px] font-medium">
              Masuk
            </Link>
            <Link href="/masuk?mode=daftar" className="inline-flex min-h-11 items-center justify-center rounded-md bg-brand text-[14px] font-semibold text-white">
              Daftar gratis
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export function Hl({ children }: { children: ReactNode }) {
  return (
    <span className="relative whitespace-nowrap">
      <span aria-hidden className="absolute inset-x-[-0.06em] bottom-[0.04em] h-[0.14em] rounded-sm bg-lime" />
      <span className="relative">{children}</span>
    </span>
  );
}

export function Steps({ steps }: { steps: { title: string; text: string; icon: ReactNode }[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % steps.length), 2800);
    return () => clearInterval(t);
  }, [auto, steps.length]);
  return (
    <ol className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <span aria-hidden className="absolute left-[8%] right-[8%] top-[27px] hidden h-px bg-line lg:block" />
      <span aria-hidden className="absolute left-[8%] top-[27px] hidden h-px bg-brand transition-[width] duration-700 lg:block" style={{ width: `${(i / (steps.length - 1)) * 84}%` }} />
      {steps.map((s, n) => {
        const state = n < i ? "done" : n === i ? "current" : "next";
        return (
          <li key={s.title}>
            <button
              onClick={() => {
                setAuto(false);
                setI(n);
              }}
              className={`relative flex h-full w-full flex-col items-start gap-3 rounded-xl p-4 text-left transition-colors lg:items-center lg:text-center ${state === "current" ? "bg-white shadow-[0_10px_30px_-14px_rgba(7,21,13,0.25)] ring-1 ring-line" : "hover:bg-white/60"}`}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-colors ${state === "next" ? "border-line bg-white text-muted" : "border-brand bg-brand text-white"} ${state === "current" ? "shadow-[0_0_0_6px_var(--brand-soft)]" : ""}`}>
                {s.icon}
                <span className="absolute -right-1 -top-1 rounded-full bg-hero px-1.5 py-0.5 font-mono text-[10px] text-lime">{String(n + 1).padStart(2, "0")}</span>
              </span>
              <span className="text-[16px] font-semibold tracking-tight">{s.title}</span>
              <span className="text-[14px] leading-relaxed text-muted">{s.text}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function FlowTabs({ tabs }: { tabs: { label: string; steps: { title: string; text: string; icon: ReactNode }[] }[] }) {
  const [t, setT] = useState(0);
  return (
    <div>
      <div className="mb-6 inline-grid grid-cols-2 gap-1 rounded-lg bg-white p-1 ring-1 ring-line" role="tablist" aria-label="Pilih alur">
        {tabs.map((x, i) => (
          <button key={x.label} role="tab" aria-selected={t === i} onClick={() => setT(i)} className={`min-h-10 rounded-md px-4 text-[14px] font-medium transition-colors ${t === i ? "bg-hero text-white" : "text-muted hover:text-ink"}`}>
            {x.label}
          </button>
        ))}
      </div>
      <div key={t} className="lp-enter">
        <Steps steps={tabs[t].steps} />
      </div>
    </div>
  );
}
