"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { BadgeCheck, MapPin, Search, Sparkles, Truck } from "lucide-react";

const QUERIES = ["laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", "servis laptop panas dekat dago"];
const CHIPS = [
  ["Laundry", "≤ 8.000/kg", "Antar-jemput"],
  ["Angkut", "Sabtu pagi", "Sekeloa + sekitar"],
  ["Servis", "Dago + sekitar", "Buka sekarang"],
];

const RESULTS = [
  [
    { t: "Laundry kiloan antar-jemput", p: "Bu Rina · Cisitu", price: "Rp7.000/kg", done: 48 },
    { t: "Laundry express 6 jam", p: "Nia Laundry · Sekeloa", price: "Rp8.000/kg", done: 9 },
  ],
  [
    { t: "Angkut pindahan + 1 helper", p: "Pak Asep · Sekeloa", price: "Rp120.000/trip", done: 31 },
    { t: "Angkut motor roda tiga", p: "Mas Anton · Dago", price: "Rp70.000/trip", done: 19 },
  ],
  [
    { t: "Thermal paste & install ulang", p: "Yusuf Servis · Dago", price: "Rp75.000", done: 22 },
    { t: "Bersih kipas laptop panggilan", p: "Bagas · Cisitu", price: "Rp60.000", done: 27 },
  ],
];

export function HeroPhone() {
  const reduce = useReducedMotion();
  const [k, setK] = useState(0);
  const [typedRaw, setTyped] = useState(0);
  const typed = reduce ? QUERIES[k].length : typedRaw;
  useEffect(() => {
    if (reduce) return;
    const q = QUERIES[k];
    if (typed < q.length) {
      const t = setTimeout(() => setTyped((v) => v + 1), 45);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setK((v) => (v + 1) % QUERIES.length);
      setTyped(0);
    }, 3400);
    return () => clearTimeout(t);
  }, [typed, k, reduce]);

  const doneTyping = typed >= QUERIES[k].length;
  const showRes = typed > QUERIES[k].length * 0.35;

  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      <div aria-hidden className="absolute -inset-10 rounded-full bg-[#048a24] opacity-25 blur-3xl" />
      <div className="relative rounded-[34px] border border-white/15 bg-hero-deep/70 p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur">
        <div className="overflow-hidden rounded-[26px] bg-[#f6f6f6] text-ink">
          <div className="flex items-center justify-between bg-white px-4 pb-2 pt-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-medium">
              <MapPin size={11} className="text-brand" /> Sekeloa
            </span>
            <span className="h-1.5 w-12 rounded-full bg-line" />
          </div>
          <div className="bg-white px-4 pb-4">
            <p className="text-[19px] font-semibold leading-tight tracking-tight">Butuh bantuan di sekitar Sekeloa?</p>
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-line-strong bg-white px-3 py-2.5 text-[12.5px]">
              <Search size={14} className="text-muted" />
              <span className="truncate">
                {QUERIES[k].slice(0, typed)}
                <span className="lp-caret" />
              </span>
            </div>
            <div className="mt-2.5 flex gap-1.5">
              {CHIPS[k].map((c, i) => (
                <span key={`${k}-${c}`} className={`rounded-full border px-2 py-0.5 text-[10.5px] transition-opacity duration-300 ${doneTyping ? "opacity-100" : "opacity-0"} ${i === 0 ? "border-brand bg-brand-soft text-brand-lo" : "border-line text-muted"}`} style={{ transitionDelay: `${i * 90}ms` }}>
                  {c}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-2 p-3">
            {RESULTS[k].map((r, i) => (
              <div key={`${k}-${r.t}`} className={`rounded-lg border border-line bg-white p-3 transition-all duration-500 ${showRes ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`} style={{ transitionDelay: `${150 + i * 120}ms` }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold">{r.t}</p>
                    <p className="text-[11px] text-muted">{r.p}</p>
                  </div>
                  <p className="whitespace-nowrap text-[12.5px] font-semibold tabular-nums">{r.price}</p>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-medium text-brand-lo">
                    <BadgeCheck size={10} /> Terverifikasi
                  </span>
                  <span className="rounded bg-subtle px-1.5 py-0.5 text-[10px] text-muted">{r.done} selesai</span>
                  {i === 0 && (
                    <span className="inline-flex items-center gap-1 rounded bg-subtle px-1.5 py-0.5 text-[10px] text-muted">
                      <Truck size={10} /> Antar-jemput
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div className={`flex items-center gap-2 rounded-lg bg-hero px-3 py-2.5 text-[11.5px] text-white transition-opacity duration-500 ${doneTyping ? "opacity-100" : "opacity-0"}`} style={{ transitionDelay: "520ms" }}>
              <Sparkles size={13} className="text-lime" />
              <span className="flex-1">
                Paling hemat: <b>[1]</b>. Paling cepat balas: <b>[2]</b>.
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="lp-float absolute -left-8 -bottom-5 hidden rounded-xl border border-white/15 bg-hero-deep/85 px-3.5 py-2.5 text-white shadow-xl backdrop-blur sm:block">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-lime/80">Penawaran masuk</p>
        <p className="text-[15px] font-semibold">Rp120.000 · Sab 08.30</p>
      </div>
    </div>
  );
}
