"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Mark } from "./Logo";

export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("oper:welcomed"))document.documentElement.dataset.welcomed="1";var t=JSON.parse(localStorage.getItem("oper:v1")||"{}").theme;if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export function Intro() {
  const [launching, setLaunching] = useState(false);

  function start() {
    if (launching) return;
    setLaunching(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () => {
        try {
          sessionStorage.setItem("oper:welcomed", "1");
        } catch {}
        document.documentElement.dataset.welcomed = "1";
      },
      reduce ? 0 : 1100,
    );
  }

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro-backdrop" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <main className="intro-main">
        <div className="intro-logo">
          <span className="intro-halo" aria-hidden="true" />
          <span className="intro-mark">
            <Mark size={92} live />
          </span>
        </div>
        <div className="reveal d1 wordmark" style={{ fontSize: 44 }}>
          oper
        </div>
        <p className="eyebrow justify-center mt-3 reveal d2">Jasa sehari-hari di sekitarmu</p>
        <h1 id="intro-title" className="mt-4 text-[27px] font-extrabold tracking-[-0.04em] leading-[1.12]">
          <span className="reveal d3">Butuh bantuan dekat sini?</span>
          <span className="reveal d4 hero-title" style={{ fontSize: "inherit" }}>
            <em>Oper aja.</em>
          </span>
        </h1>
        <p className="reveal d5 mt-3 text-[14.5px] muted leading-relaxed">Temukan laundry, angkut, jastip, servis, dan tukang di sekitarmu. Bandingkan dengan bantuan AI, lalu chat langsung dengan penyedianya.</p>
        <ul className="intro-benefits reveal d6">
          <li>
            <Check size={16} />
            Tarif, jadwal, dan area dalam format seragam
          </li>
          <li>
            <Check size={16} />
            Jawaban AI selalu mengutip sumbernya
          </li>
          <li>
            <Check size={16} />
            Atau posting kebutuhan, biar penyedia yang datang
          </li>
        </ul>
        <div className="reveal d7 mt-7">
          <button className="cta" onClick={start} disabled={launching} autoFocus>
            <span className="cta-shine" aria-hidden="true" />
            <span>Mulai cari jasa</span>
            <ArrowRight size={18} className="arrow" />
          </button>
          <p className="mt-3 text-[11.5px] muted">Prototipe STACK 2026 · data penyedia simulasi</p>
        </div>
      </main>
      {launching && (
        <div className="takeover" aria-hidden="true">
          <div className="takeover-mark">
            <i />
            <i />
            <i />
            <Mark size={64} live />
          </div>
          <p className="thinking-shimmer text-[14px]">Menyiapkan jasa di sekitarmu…</p>
        </div>
      )}
    </div>
  );
}
