"use client";

import { ArrowRight, Check } from "lucide-react";
import { Logo } from "./Logo";

export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("oper:welcomed"))document.documentElement.dataset.welcomed="1";var t=JSON.parse(localStorage.getItem("oper:v1")||"{}").theme;if(t)document.documentElement.dataset.theme=t}catch(e){}`;

const BENEFITS = ["Tarif, jadwal, dan area dalam format yang seragam", "Pesan langsung, lalu pantau penjual menuju lokasimu", "Atau posting kebutuhan, biar penyedia yang datang"];

export function Intro() {
  function start() {
    try {
      sessionStorage.setItem("oper:welcomed", "1");
    } catch {}
    document.documentElement.dataset.welcomed = "1";
  }

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <main className="intro-main">
        <Logo size={32} />
        <p className="eyebrow mt-8">Jasa sehari-hari di sekitarmu</p>
        <h1 id="intro-title" className="hero-title mt-3">
          Butuh bantuan dekat sini? <em>Oper aja.</em>
        </h1>
        <p className="mt-4 text-md muted">Temukan laundry, angkut, jastip, servis, dan tukang di sekitarmu, lalu chat langsung dengan penyedianya.</p>
        <ul className="intro-benefits">
          {BENEFITS.map((b) => (
            <li key={b}>
              <Check size={16} strokeWidth={2.25} />
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <button className="cta" onClick={start}>
            <span>Mulai cari jasa</span>
            <ArrowRight size={18} />
          </button>
          <p className="footnote mt-3">Prototipe STACK 2026, data penyedia simulasi</p>
        </div>
      </main>
    </div>
  );
}
