"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Logo } from "@/components/Logo";

export const NAV_LINKS = [
  { href: "#masalah", label: "Masalah" },
  { href: "#cara-kerja", label: "Cara kerja" },
  { href: "#fitur", label: "Fitur" },
  { href: "#agen", label: "Agen Cari" },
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
    <div className="relative z-50 border-b border-line bg-forest text-white">
      <div className="flex min-h-9 items-center justify-center gap-3 px-4 py-1.5 text-[13px]">
        <span className="hidden text-white/75 sm:inline">Prototipe Oper untuk STACK 2026, Case 2: Stronger Communities and Everyday Services</span>
        <span className="text-white/75 sm:hidden">Prototipe STACK 2026</span>
        <Link href="/masuk?mode=demo" className="group inline-flex items-center gap-1 whitespace-nowrap font-semibold text-lime hover:text-white">
          Coba demo <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

const navItem = "relative inline-flex min-h-10 items-center rounded-full px-3.5 text-[14px] font-medium transition-colors";
const EASE = "ease-[cubic-bezier(0.2,0.8,0.2,1)]";

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);
  const reduce = useReducedMotion();
  // Saat klik menu, abaikan pembaruan dari observer sampai gulir halus selesai.
  const lockUntil = useRef(0);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockUntil.current) return;
        for (const e of entries) if (e.isIntersecting) setCurrent(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV_LINKS.forEach((l) => {
      const el = document.getElementById(l.href.slice(1));
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", on);
      io.disconnect();
    };
  }, []);

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    const el = document.getElementById(href.slice(1));
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    setCurrent(href);
    lockUntil.current = e.timeStamp + 900;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", href);
  };

  // Menciut jadi pil mengambang di tengah setelah halaman digulir.
  const pill = scrolled && !open;

  return (
    <header className={`sticky top-0 z-40 transition-[padding] duration-500 motion-reduce:transition-none ${EASE} ${pill ? "px-3 pt-2.5 sm:px-5 sm:pt-3" : "px-0 pt-0"}`}>
      <div
        className={`mx-auto flex w-full items-center gap-6 border backdrop-blur-md transition-[max-width,height,padding,border-radius,background-color,border-color,box-shadow] duration-500 motion-reduce:transition-none ${EASE} ${
          pill
            ? "h-14 max-w-[940px] rounded-[28px] border-line bg-white/85 pl-5 pr-2 shadow-[0_14px_34px_-18px_#17211c55]"
            : `h-16 max-w-[1280px] rounded-[0px] bg-kertas/85 px-5 shadow-none sm:px-8 lg:px-12 ${open ? "border-x-transparent border-t-transparent border-b-line" : "border-transparent"}`
        }`}
      >
        <Link href="/" aria-label="Oper, halaman utama" className="shrink-0">
          <Logo size={pill ? 26 : 28} />
        </Link>
        <nav aria-label="Halaman" className="hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((l) => {
            const on = current === l.href;
            return (
              <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} aria-current={on ? "location" : undefined} className={`${navItem} ${on ? "text-ink" : "text-muted hover:text-ink"}`}>
                {on && (
                  <motion.span
                    layoutId="lp-nav-pill"
                    aria-hidden
                    className={`absolute inset-0 rounded-full ${pill ? "bg-kertas" : "bg-white shadow-[0_1px_2px_#17211c14]"}`}
                    transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/masuk" className="hidden min-h-10 items-center rounded-full px-4 text-[14px] font-semibold text-ink hover:bg-black/5 sm:inline-flex">
            Masuk
          </Link>
          <Link href="/masuk?mode=daftar" className="hidden min-h-10 items-center rounded-full bg-lime px-5 text-[14px] font-semibold text-ink ink-sticker hover:bg-[#e0ea78] sm:inline-flex">
            Daftar gratis
          </Link>
          <button type="button" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-black/5 lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Menu" className="border-b border-line bg-kertas px-4 pb-4 pt-2 lg:hidden">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} className="flex min-h-12 items-center rounded-xl px-3 text-[15px] font-medium text-ink hover:bg-white">
              {l.label}
            </a>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Link href="/masuk" className="inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong text-[14px] font-semibold">
              Masuk
            </Link>
            <Link href="/masuk?mode=daftar" className="inline-flex min-h-11 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white">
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
    <ol className="relative grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[43px] hidden h-[2px] rounded bg-line lg:block" />
      <span aria-hidden className="absolute left-[12.5%] top-[43px] hidden h-[2px] rounded bg-moss transition-[width] duration-700 lg:block" style={{ width: `${(i / (steps.length - 1)) * 75}%` }} />
      {steps.map((s, n) => {
        const state = n < i ? "done" : n === i ? "current" : "next";
        return (
          <li key={s.title}>
            <button
              onClick={() => {
                setAuto(false);
                setI(n);
              }}
              className={`relative flex h-full w-full flex-col items-start gap-2 rounded-xl p-3 text-left sm:gap-3 sm:p-4 transition-colors lg:items-center lg:text-center ${state === "current" ? "border border-line bg-white shadow-[0_10px_30px_-12px_#17211c26]" : "border border-transparent hover:bg-white/60"}`}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 sm:h-14 sm:w-14 [&>svg]:h-[18px] [&>svg]:w-[18px] sm:[&>svg]:h-6 sm:[&>svg]:w-6 transition-colors ${state === "next" ? "border-line bg-white text-muted" : "border-moss bg-moss text-white"} ${state === "current" ? "shadow-[0_0_0_6px_color-mix(in_srgb,var(--moss)_15%,transparent)]" : ""}`}>
                {s.icon}
                <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-lime text-[11px] font-bold leading-none text-forest sm:h-6 sm:w-6 sm:text-[12px]">{n + 1}</span>
              </span>
              <span className="font-serif text-[15px] sm:text-[19px]">{s.title}</span>
              <span className="text-[12px] leading-snug text-muted sm:text-[14px] sm:leading-relaxed">{s.text}</span>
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
      <div className="mb-4 inline-grid grid-cols-2 sm:mb-6 gap-1 rounded-full bg-white p-1 shadow-[0_1px_2px_#17211c14]" role="tablist" aria-label="Pilih alur">
        {tabs.map((x, i) => (
          <button key={x.label} role="tab" aria-selected={t === i} onClick={() => setT(i)} className={`min-h-10 rounded-full px-4 text-[13px] font-semibold transition-colors sm:px-5 sm:text-[14px] ${t === i ? "bg-ink text-white" : "text-muted hover:text-ink"}`}>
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
