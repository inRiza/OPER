"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, BatteryFull, CalendarDays, Home, MessageCircle, Newspaper, Search, Signal, SlidersHorizontal, Star, User, Wifi } from "lucide-react";
import { AREA_CENTER, distanceKm, isOpenAt, rupiah, serviceLocation } from "@oper/be/domain";
import { SERVICES, priceFrom, priceUnit, provider } from "@oper/be/seed";
import { Mark } from "@/components/Logo";
import { photoFor } from "@/lib/photos";

const QUERY = "laundry antar-jemput";
const ME = AREA_CENTER.sekeloa;
const RESULTS = SERVICES.filter((s) => s.category === "laundry")
  .map((s, i) => ({ s, i, p: provider(s.providerId), km: distanceKm(ME, serviceLocation(s)), price: priceFrom(s), unit: priceUnit(s) }))
  .sort((a, b) => Number(b.s.pickup === true) - Number(a.s.pickup === true) || a.km - b.km)
  .slice(0, 3);

const TABS = [
  { icon: Home, label: "Beranda" },
  { icon: Search, label: "Cari", on: true },
  { icon: Newspaper, label: "Sekitar" },
  { icon: MessageCircle, label: "Chat" },
  { icon: CalendarDays, label: "Agenda" },
  { icon: User, label: "Saya" },
];

/** Mockup HP berisi layar Cari Oper dengan data seed nyata. Satu animasi saat dimuat: kueri diketik, lalu hasil muncul. */
export function DemoPhone() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setN(QUERY.length), 0);
      return () => clearTimeout(t);
    }
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= QUERY.length) clearInterval(t);
    }, 55);
    return () => clearInterval(t);
  }, []);
  const typed = n >= QUERY.length;
  const [now] = useState(() => new Date());

  return (
    <div className="dp" role="img" aria-label={`Tampilan aplikasi Oper: hasil pencarian "${QUERY}" di sekitar Sekeloa`}>
      <div className="dp-screen" aria-hidden>
        <div className="dp-status">
          <span>9.41</span>
          <span className="dp-island" />
          <span className="flex items-center gap-1">
            <Signal size={12} strokeWidth={2.5} />
            <Wifi size={12} strokeWidth={2.5} />
            <BatteryFull size={15} strokeWidth={2} />
          </span>
        </div>

        <div className="dp-body">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Mark size={22} />
              <b className="text-[15px] tracking-[-0.02em]">Cari jasa</b>
            </span>
            <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-soft text-[10px] font-bold text-brand-lo">SA</span>
          </div>

          <div className="dp-search">
            <Search size={14} className="text-muted" />
            <span className="min-w-0 flex-1 truncate">
              {QUERY.slice(0, n)}
              {!typed && <span className="lp-caret" />}
            </span>
            <SlidersHorizontal size={14} className="text-muted" />
          </div>

          <div className="dp-seg">
            <span className="on">Telusuri</span>
            <span>Agen Cari</span>
          </div>

          <div className="dp-chips">
            <span className="on">Antar-jemput</span>
            <span>Sekeloa + sebelah</span>
            <span>Buka sekarang</span>
          </div>

          <p className="mt-3 text-[11px] font-semibold text-muted">{typed ? `${RESULTS.length} jasa cocok, terdekat dulu` : "Mencari…"}</p>

          <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
            {RESULTS.map((r, k) => (
              <li key={r.s.id} className={`dp-card ${typed ? "in" : ""}`} style={{ transitionDelay: `${k * 90}ms` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photoFor("laundry", r.i + 1, 120)} alt="" className="h-12 w-12 shrink-0 rounded-[10px] object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-bold leading-tight">{r.s.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                    <span className="truncate">{r.p.name}</span>
                    {r.p.verified && <BadgeCheck size={11} className="shrink-0 text-moss" />}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                    {r.p.recommendTotal > 0 && (
                      <span className="inline-flex items-center gap-0.5 font-semibold">
                        <Star size={10} className="fill-[#e5a50a] text-[#e5a50a]" />
                        {(Math.round((r.p.recommendYes / r.p.recommendTotal) * 50) / 10).toLocaleString("id-ID")}
                      </span>
                    )}
                    <span className="text-muted">{r.km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km</span>
                    {typed && isOpenAt(r.s.schedule, now) && <span className="rounded-full bg-brand-soft px-1.5 py-px font-semibold text-brand-lo">Buka</span>}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[12px] font-extrabold tracking-[-0.02em]">{r.price != null ? rupiah(r.price) : "Tanya"}</p>
                  {r.unit && <p className="text-[10px] text-muted">per {r.unit}</p>}
                </div>
              </li>
            ))}
          </ul>

          <div className={`dp-agent ${typed ? "in" : ""}`}>
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime text-forest">
              <MessageCircle size={12} />
            </span>
            <span className="text-[10.5px] leading-snug">Bingung pilih? Agen Cari bisa tanya ketiganya sekaligus.</span>
          </div>
        </div>

        <nav className="dp-tabs">
          {TABS.map((t) => (
            <span key={t.label} className={t.on ? "on" : ""}>
              <t.icon size={15} strokeWidth={t.on ? 2.2 : 1.8} />
              {t.label}
            </span>
          ))}
        </nav>
        <span className="dp-home" />
      </div>
    </div>
  );
}
