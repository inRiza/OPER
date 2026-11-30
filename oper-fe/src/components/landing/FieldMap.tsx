import type { ReactNode } from "react";
import { BadgeCheck, Megaphone } from "lucide-react";
import { CatIcon } from "@/components/icons";

type Ticket = { cat: string; title: string; who: string; area: string; price: string; done: number; x: string; y: string; lx: string; ly: string; tilt: number; hideSm?: boolean };

const TICKETS: Ticket[] = [
  { cat: "laundry", title: "Laundry kiloan antar-jemput", who: "Bu Rina", area: "Cisitu", price: "Rp7.000/kg", done: 48, x: "6%", y: "14%", lx: "4%", ly: "9%", tilt: -3 },
  { cat: "angkut", title: "Angkut pindahan + 1 helper", who: "Pak Asep", area: "Sekeloa", price: "Rp120.000/trip", done: 31, x: "62%", y: "9%", lx: "33%", ly: "6%", tilt: 2.5 },
  { cat: "servis", title: "Servis laptop panggilan", who: "Yusuf Servis", area: "Dago", price: "Rp75.000", done: 22, x: "40%", y: "56%", lx: "34%", ly: "60%", tilt: -1.5, hideSm: true },
  { cat: "jastip", title: "Jastip makan Jatinangor", who: "Dimas", area: "Ganesha", price: "Rp5.000/titip", done: 64, x: "72%", y: "58%", lx: "14%", ly: "36%", tilt: 3, hideSm: true },
];

const STREETS: { d: string; w: number; label?: string; lx?: number; ly?: number; rot?: number }[] = [
  { d: "M-20 210 L1220 150", w: 22, label: "JL. GANESHA", lx: 470, ly: 178, rot: -2.8 },
  { d: "M-20 430 L1220 380", w: 18, label: "JL. TAMANSARI", lx: 150, ly: 418, rot: -2.3 },
  { d: "M300 -20 L250 600", w: 20, label: "JL. DIPATIUKUR", lx: 262, ly: 330, rot: -84.5 },
  { d: "M640 -20 L700 600", w: 24, label: "JL. IR. H. JUANDA", lx: 677, ly: 300, rot: 84.3 },
  { d: "M960 -20 L1010 600", w: 16, label: "JL. TUBAGUS ISMAIL", lx: 990, ly: 280, rot: 84.3 },
  { d: "M700 470 C820 430 900 520 1220 470", w: 14, label: "SEKELOA", lx: 930, ly: 486, rot: -1 },
  { d: "M-20 90 C180 120 300 40 520 70", w: 12, label: "CISITU", lx: 120, ly: 92, rot: 4 },
];

const STOPS = [
  { x: 296, y: 196 },
  { x: 664, y: 166 },
  { x: 986, y: 140 },
  { x: 270, y: 426 },
  { x: 690, y: 396 },
];

const DOTS = [
  { cx: 168, cy: 300, r: 58, c: "var(--forest)" },
  { cx: 240, cy: 120, r: 18, c: "var(--lime)" },
  { cx: 560, cy: 110, r: 42, c: "var(--lime)" },
  { cx: 860, cy: 74, r: 24, c: "var(--forest)" },
  { cx: 820, cy: 300, r: 64, c: "var(--lime)" },
  { cx: 1140, cy: 250, r: 30, c: "var(--stone)" },
  { cx: 470, cy: 500, r: 22, c: "var(--stone)" },
  { cx: 1100, cy: 520, r: 46, c: "var(--forest)" },
];

function TicketCard({ t }: { t: Ticket }) {
  return (
    <div className={`fm-ticket ${t.hideSm ? "hidden sm:block" : ""}`} style={{ ["--x" as string]: t.x, ["--y" as string]: t.y, ["--lx" as string]: t.lx, ["--ly" as string]: t.ly, ["--tilt" as string]: `${t.tilt}deg` }}>
      <div className="flex items-center gap-2">
        <span className="fm-ico">
          <CatIcon code={t.cat} size={15} />
        </span>
        <span className="min-w-0">
          <b className="block truncate text-[13.5px] leading-tight">{t.title}</b>
          <span className="block truncate text-[12px] text-[#5b645c]">
            {t.who}, {t.area}
          </span>
        </span>
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-3 border-t border-dashed border-[#1d242040] pt-2">
        <span className="inline-flex items-center gap-1 text-[11.5px] text-[#3e6b4a]">
          <BadgeCheck size={13} /> {t.done} selesai
        </span>
        <b className="text-[15px] tabular-nums">{t.price}</b>
      </div>
    </div>
  );
}

export function FieldMap({ children }: { children?: ReactNode }) {
  return (
    <div className="fm">
      <svg aria-hidden viewBox="0 0 1200 560" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="fm-blocks" width="46" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-3)">
            <rect width="46" height="34" fill="#dcdbd1" />
            <path d="M0 0H46M0 0V34" stroke="#f4f4ee" strokeWidth="5" />
          </pattern>
          <pattern id="fm-blocks-b" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
            <rect width="40" height="40" fill="#dcdbd1" />
            <path d="M0 0H40M0 0V40" stroke="#f4f4ee" strokeWidth="5" />
          </pattern>
        </defs>
        <rect width="1200" height="560" fill="url(#fm-blocks)" />
        <path d="M700 -20 L1220 -20 L1220 330 L1010 360 Z" fill="url(#fm-blocks-b)" />
        <path d="M80 470 C160 440 230 500 330 470 L340 600 L60 600 Z" fill="#c9d1bd" />
        {STREETS.map((s, i) => (
          <path key={i} d={s.d} stroke="#fafaf6" strokeWidth={s.w} fill="none" strokeLinecap="round" />
        ))}
        {DOTS.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={d.c} opacity={d.c === "var(--stone)" ? 0.85 : 1} />
        ))}
        {STREETS.filter((s) => s.label).map((s) => (
          <text key={s.label} x={s.lx} y={s.ly} transform={`rotate(${s.rot} ${s.lx} ${s.ly})`} className="fm-street">
            {s.label}
          </text>
        ))}
        {STOPS.map((s, i) => (
          <g key={i} transform={`translate(${s.x - 11} ${s.y - 11})`}>
            <rect width="22" height="22" rx="3" fill="#5e675f" />
            <text x="11" y="16" textAnchor="middle" className="fm-stop">
              A
            </text>
          </g>
        ))}
        <path d="M262 360 C340 340 420 300 520 330 S700 380 760 340" stroke="var(--forest)" strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" fill="none" />
      </svg>
      {TICKETS.map((t) => (
        <TicketCard key={t.title} t={t} />
      ))}
      <div className="fm-need" style={{ ["--tilt" as string]: "-4deg" }}>
        <span className="tape" style={{ top: -10, left: "34%", ["--tilt" as string]: "3deg" }} />
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#3e6b4a]">
          <Megaphone size={13} /> Butuh
        </span>
        <p className="mt-1 font-hand text-[17px] leading-[1.15] text-[#1d2420]">angkut lemari sabtu pagi, sekeloa ke cisitu. fee 100rb</p>
        <p className="mt-1.5 text-[11.5px] text-[#5b645c]">3 penyedia menawarkan</p>
      </div>
      <span className="fm-legend">
        <span className="fm-legend-stop">A</span> halte angkot
      </span>
      {children}
    </div>
  );
}

export function StreetPattern({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const stroke = tone === "dark" ? "rgba(250,250,246,0.035)" : "rgba(29,36,32,0.045)";
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      <defs>
        <pattern id={`sp-${tone}`} width="120" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-4)">
          <path d="M0 0H120M0 0V90M0 45H120M60 0V90" stroke={stroke} strokeWidth="6" />
          <path d="M0 22H120M30 0V90" stroke={stroke} strokeWidth="2" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#sp-${tone})`} />
    </svg>
  );
}
