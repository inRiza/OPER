"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BadgeCheck, BatteryFull, Check, ChevronLeft, ClipboardList, HandCoins, Home, List, Map as MapIcon, MessageCircle, Newspaper, Search, Signal, Sparkles, Star, User, Wifi } from "lucide-react";
import { AREA_CENTER, distanceKm, rupiah, serviceLocation } from "@oper/be/domain";
import { SERVICES, priceFrom, priceUnit, provider } from "@oper/be/seed";
import { Mark } from "@/components/Logo";
import { faceFor } from "@/lib/avatars";

const QUERY = "laundry antar-jemput";
const ME = AREA_CENTER.sekeloa;
const ALL = SERVICES.filter((s) => s.category === "laundry")
  .map((s, i) => ({ s, i, p: provider(s.providerId), loc: serviceLocation(s), km: distanceKm(ME, serviceLocation(s)), price: priceFrom(s), unit: priceUnit(s) }))
  .sort((a, b) => Number(b.s.pickup === true) - Number(a.s.pickup === true) || a.km - b.km);
const RESULTS = ALL.slice(0, 3);
const PICK = RESULTS.find((r) => r.p.name.includes("Rina")) ?? RESULTS[0];
const rate = (r: (typeof ALL)[number]) => (r.p.recommendTotal > 0 ? Math.round((r.p.recommendYes / r.p.recommendTotal) * 50) / 10 : null);

/** Proyeksi sederhana lat/lng → piksel peta mini (pusat = posisi "kamu"). */
const PX_PER_KM = 150;
const MAP_W = 272;
const MAP_H = 300;
const toXY = (lat: number, lng: number) => ({
  x: Math.max(44, Math.min(MAP_W - 44, MAP_W / 2 + (lng - ME.lng) * 111 * Math.cos((ME.lat * Math.PI) / 180) * PX_PER_KM)),
  y: Math.max(30, Math.min(MAP_H - 40, MAP_H * 0.56 - (lat - ME.lat) * 111 * PX_PER_KM)),
});

/** Adegan demo (ms). Satu putaran = alur inti Oper: cari → lihat di peta → chat & sepakat → selesai. */
const SCENES = [
  { key: "cari", label: "Cari", dur: 4600 },
  { key: "peta", label: "Lihat di peta", dur: 4800 },
  { key: "chat", label: "Chat & sepakat", dur: 5600 },
  { key: "selesai", label: "Selesai & ulasan", dur: 4000 },
] as const;
const STARTS = SCENES.reduce<number[]>((a, s, i) => [...a, i === 0 ? 0 : a[i - 1] + SCENES[i - 1].dur], []);
const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);
const TICK = 100;

export function DemoPhone() {
  const [ms, setMs] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => {
        setStill(true);
        setMs(SCENES[0].dur - TICK);
      }, 0);
      return () => clearTimeout(t);
    }
    const t = setInterval(() => {
      setMs((v) => (v + TICK) % TOTAL);
    }, TICK);
    return () => clearInterval(t);
  }, []);

  const scene = STARTS.findLastIndex((s) => ms >= s);
  const t = ms - STARTS[scene];
  const key = SCENES[scene].key;
  const jump = (i: number) => setMs(still ? STARTS[i] + SCENES[i].dur - TICK : STARTS[i]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="dp" role="img" aria-label="Demo aplikasi Oper: mencari laundry antar-jemput, melihatnya di peta, chat dan sepakat dengan Bu Rina, lalu pekerjaan selesai dan diberi ulasan">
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

          <div key={key} className="dp-body dp-scene">
            {key === "cari" && <SearchScene t={t} />}
            {key === "peta" && <MapScene t={t} />}
            {key === "chat" && <ChatScene t={t} />}
            {key === "selesai" && <DoneScene t={t} />}
          </div>

          <TabBar on={key === "chat" || key === "selesai" ? "Chat" : "Cari"} />
          <span className="dp-home" />
        </div>
      </div>

      <ol className="dp-steps" aria-label="Langkah demo">
        {SCENES.map((s, i) => (
          <li key={s.key}>
            <button type="button" onClick={() => jump(i)} aria-current={i === scene ? "step" : undefined} className={i === scene ? "on" : i < scene ? "done" : ""}>
              <span className="dp-step-bar">
                <span style={{ width: i < scene ? "100%" : i === scene ? `${Math.min(100, (t / s.dur) * 100)}%` : "0%" }} />
              </span>
              <span className="dp-step-label">
                {i + 1}. {s.label}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Header({ title, back = false, right, face }: { title: string; back?: boolean; right?: ReactNode; face?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex min-w-0 items-center gap-2">
        {back ? <ChevronLeft size={18} className="-ml-1 shrink-0" /> : <Mark size={22} />}
        {face && <Face name={face} size={26} />}
        <b className="truncate text-[15px] tracking-[-0.02em]">{title}</b>
      </span>
      {right ?? <Face name="Sari" size={28} />}
    </div>
  );
}

function Face({ name, size }: { name: string; size: number }) {
  const src = faceFor(name, size * 2);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid shrink-0 place-items-center rounded-full bg-brand-soft text-[10px] font-bold text-brand-lo" style={{ width: size, height: size }}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

function Tap({ x, y, show }: { x: string; y: string; show: boolean }) {
  return show ? <span className="dp-tap" style={{ left: x, top: y }} /> : null;
}

function SearchScene({ t }: { t: number }) {
  const n = Math.max(0, Math.min(QUERY.length, Math.floor((t - 350) / 55)));
  const typed = n >= QUERY.length;
  return (
    <>
      <Header title="Cari jasa" />
      <div className="dp-searchrow">
        <div className="dp-search">
          <Search size={14} className="text-muted" />
          <span className="min-w-0 flex-1 truncate">
            {QUERY.slice(0, n)}
            {!typed && <span className="lp-caret" />}
          </span>
        </div>
        <span className="dp-agent-btn">
          <Sparkles size={12} /> Agen Cari
        </span>
      </div>
      <div className="dp-chips">
        <span className={typed ? "on" : ""}>Antar-jemput</span>
        <span>Sekeloa + sebelah</span>
        <span>Buka sekarang</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-[11px] font-semibold text-muted">{typed ? `${RESULTS.length} jasa cocok, terdekat dulu` : "Mencari…"}</p>
        <span className={`dp-view ${t > 3300 ? "map" : ""}`}>
          <List size={11} /> <MapIcon size={11} />
        </span>
      </div>
      <ul className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-2">
        {RESULTS.map((r, k) => (
          <li key={r.s.id} className={`dp-card ${typed ? "in" : ""}`} style={{ transitionDelay: `${k * 90}ms` }}>
            <Face name={r.p.name} size={40} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold leading-tight">{r.s.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                <span className="truncate">{r.p.name}</span>
                {r.p.verified && <BadgeCheck size={11} className="shrink-0 text-moss" />}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                {rate(r) != null && (
                  <span className="inline-flex items-center gap-0.5 font-semibold">
                    <Star size={10} className="fill-[#e5a50a] text-[#e5a50a]" />
                    {rate(r)!.toLocaleString("id-ID")}
                  </span>
                )}
                <span className="whitespace-nowrap text-muted">{r.km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km</span>
                {r.s.pickup && <span className="truncate rounded-full bg-brand-soft px-1.5 py-px font-semibold text-brand-lo">Jemput</span>}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[12px] font-extrabold tracking-[-0.02em]">{r.price != null ? rupiah(r.price) : "Tanya"}</p>
              {r.unit && <p className="text-[10px] text-muted">per {r.unit}</p>}
            </div>
          </li>
        ))}
      </ul>
      <Tap x="88%" y="31%" show={t > 3100 && t < 3900} />
    </>
  );
}

function MapScene({ t }: { t: number }) {
  const me = toXY(ME.lat, ME.lng);
  const picked = t > 1700;
  return (
    <>
      <Header title="Peta sekitar" />
      <div className="dp-map">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <rect width={MAP_W} height={MAP_H} fill="#eef1e6" />
          <path d="M-10 70 L290 40 M-10 190 L290 168 M60 -10 L84 320 M190 -10 L172 320 M-10 262 L290 250" stroke="#fff" strokeWidth="13" />
          <path d="M-10 130 L290 108 M128 -10 L136 320 M240 -10 L236 320 M24 -10 L30 320" stroke="#fff" strokeWidth="6" />
          <path d="M150 200 q40 -10 60 20 t50 30 l0 80 l-120 0 z" fill="#d9e6c8" />
          <text x="98" y="64" className="dp-street" transform="rotate(-6 98 64)">JL. DIPATIUKUR</text>
          <text x="196" y="182" className="dp-street" transform="rotate(-4 196 182)">JL. SEKELOA</text>
          <text x="80" y="86" className="dp-street" transform="rotate(86 80 86)">JL. TUBAGUS ISMAIL</text>
        </svg>
        <span className="dp-radius" style={{ left: me.x, top: me.y }} />
        <span className="dp-me" style={{ left: me.x, top: me.y }} />
        {ALL.slice(0, 5).map((r, k) => {
          const p = toXY(r.loc.lat, r.loc.lng);
          const on = picked && r.s.id === PICK.s.id;
          return (
            <span key={r.s.id} className={`dp-pin ${t > 250 + k * 160 ? "in" : ""} ${on ? "on" : ""} ${picked && !on ? "dim" : ""}`} style={{ left: p.x, top: p.y }}>
              {r.price != null ? `${Math.round(r.price / 1000)}rb/${r.unit ?? ""}` : "Tanya"}
            </span>
          );
        })}
        <div className={`dp-sheet ${picked ? "in" : ""}`}>
          <div className="flex items-center gap-2.5">
            <Face name={PICK.p.name} size={36} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-bold leading-tight">{PICK.s.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                {PICK.p.name} <BadgeCheck size={10} className="text-moss" /> · {PICK.km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km
              </p>
            </div>
            <b className="text-[12px]">{PICK.price != null ? rupiah(PICK.price) : ""}</b>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold">
            <span className="dp-btn ghost">Lihat profil</span>
            <span className={`dp-btn ${t > 3700 ? "press" : ""}`}>
              <MessageCircle size={11} /> Chat
            </span>
          </div>
        </div>
        <Tap x={`${(toXY(PICK.loc.lat, PICK.loc.lng).x / MAP_W) * 100}%`} y={`${(toXY(PICK.loc.lat, PICK.loc.lng).y / MAP_H) * 100}%`} show={t > 1300 && t < 2000} />
        <Tap x="74%" y="90%" show={t > 3500 && t < 4300} />
      </div>
    </>
  );
}

function ChatScene({ t }: { t: number }) {
  const offer = t > 2000;
  const accepted = t > 3900;
  return (
    <>
      <Header
        title={PICK.p.name}
        face={PICK.p.name}
        back
        right={<span className={`dp-status-pill ${accepted ? "ok" : ""}`}>{accepted ? "Disepakati" : "Tanya-tanya"}</span>}
      />
      <div className="dp-chat">
        <div className={`dp-bubble out ${t > 300 ? "in" : ""}`}>
          <span className="flex items-center gap-1 text-[9.5px] font-semibold text-brand-lo">
            <ClipboardList size={10} /> Kartu kebutuhan
          </span>
          <b className="mt-0.5 block text-[11.5px]">Laundry 5 kg, jemput besok</b>
          <span className="text-[10px] text-muted">Sekeloa · 08.00 · budget Rp40.000</span>
        </div>
        {t > 1100 && !offer && (
          <div className="dp-typing">
            <i />
            <i />
            <i />
          </div>
        )}
        <div className={`dp-bubble offer ${offer ? "in" : ""}`}>
          <span className="flex items-center gap-1 text-[9.5px] font-semibold text-brand-lo">
            <HandCoins size={10} /> Kartu penawaran
          </span>
          <b className="mt-0.5 block font-serif text-[19px] font-normal leading-tight">Rp35.000</b>
          <span className="text-[10px] text-muted">5 kg × {PICK.price != null ? rupiah(PICK.price) : ""}, jemput 08.00</span>
          <div className="mt-2 grid grid-cols-2 gap-1.5 text-[10.5px] font-semibold">
            <span className="dp-btn ghost">Tolak</span>
            <span className={`dp-btn ${accepted ? "done" : t > 3500 ? "press" : ""}`}>{accepted ? <><Check size={11} /> Diterima</> : "Terima"}</span>
          </div>
        </div>
        <p className={`dp-sys ${accepted ? "in" : ""}`}>Kesepakatan tercatat · Rp35.000, besok 08.00</p>
        <Tap x="74%" y="66%" show={t > 3300 && t < 4000} />
      </div>
      <div className="dp-compose">
        <span>Tulis pesan…</span>
      </div>
    </>
  );
}

function DoneScene({ t }: { t: number }) {
  const steps = ["Disepakati", "Dibayar", "Dikerjakan", "Selesai"];
  const lit = Math.min(steps.length, 1 + Math.floor(t / 450));
  const stars = Math.max(0, Math.min(5, Math.floor((t - 2000) / 160)));
  return (
    <>
      <Header title="Pekerjaan" back />
      <div className="mt-3 rounded-[14px] border border-[#e1e4de] bg-white p-3">
        <p className="text-[11.5px] font-bold">Laundry 5 kg · {PICK.p.name}</p>
        <p className="text-[10px] text-muted">Rp35.000 · jemput 08.00</p>
        <ol className="mt-3 grid gap-2">
          {steps.map((s, i) => (
            <li key={s} className={`dp-job ${i < lit ? "on" : ""}`}>
              <span>{i < lit ? <Check size={10} strokeWidth={3} /> : i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>
      <div className={`dp-review ${t > 1900 ? "in" : ""}`}>
        <p className="text-[11px] font-semibold">Gimana hasilnya?</p>
        <p className="mt-1 flex gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={17} className={i < stars ? "fill-[#e5a50a] text-[#e5a50a]" : "text-[#d5d9d2]"} />
          ))}
        </p>
        <p className={`mt-1.5 font-hand text-[13px] leading-tight transition-opacity ${stars >= 5 ? "opacity-100" : "opacity-0"}`}>wangi, rapi, jemputnya tepat waktu!</p>
      </div>
      <p className={`dp-sys mt-2 ${t > 3100 ? "in" : ""}`}>Ulasan masuk ke profil {PICK.p.name}</p>
    </>
  );
}

const TABS = [
  { icon: Home, label: "Beranda" },
  { icon: Search, label: "Cari" },
  { icon: Newspaper, label: "Sekitar" },
  { icon: MessageCircle, label: "Chat" },
  { icon: User, label: "Saya" },
];

function TabBar({ on }: { on: string }) {
  return (
    <nav className="dp-tabs">
      {TABS.map((x) => (
        <span key={x.label} className={x.label === on ? "on" : ""}>
          <x.icon size={15} strokeWidth={x.label === on ? 2.2 : 1.8} />
          {x.label}
        </span>
      ))}
    </nav>
  );
}
