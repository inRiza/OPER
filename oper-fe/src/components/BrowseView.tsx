"use client";

import Link from "next/link";
import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import { Map as MapIcon, Megaphone, PanelRightClose, Search, Sparkles, X } from "lucide-react";
import { AREAS, AREA_CENTER, CATEGORIES, distanceKm, isOpenAt, serviceLocation, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { EMPTY_FILTERS, searchServices } from "@oper/be/search";
import { priceFrom, provider } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { ResultsMap, type Pin } from "@/components/ResultsMap";
import { ServiceCard } from "@/components/ServiceCard";
import { Select, type SelectOption } from "@/components/Select";
import { Empty } from "@/components/ui";
import { seedReviews } from "@/lib/portfolio";
import { useStore } from "@/lib/store";

type Sort = "near" | "cheap" | "rating";
const NEAR_KM = 2;
const PRICES = [10000, 25000, 50000, 100000];

const WIDE = "(min-width: 1200px)";
const subscribeWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Peta hanya dipasang di layar lebar; di HP elemen peta tidak dirender sama sekali. */
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

const MAP_KEY = "oper:browse-map";

const SORTS: SelectOption<Sort>[] = [
  { value: "near", label: "Terdekat" },
  { value: "cheap", label: "Termurah" },
  { value: "rating", label: "Rating tertinggi" },
];
const PRICE_OPTS: SelectOption<number | null>[] = [{ value: null, label: "Harga berapa pun" }, ...PRICES.map((p) => ({ value: p, label: `Mulai ≤ Rp${p / 1000}rb` }))];
const OPEN_OPTS: SelectOption<boolean>[] = [
  { value: false, label: "Jam buka: kapan saja" },
  { value: true, label: "Buka sekarang" },
];
const PICKUP_OPTS: SelectOption<boolean>[] = [
  { value: false, label: "Semua cara layanan" },
  { value: true, label: "Bisa antar-jemput" },
];

/** Halaman Cari tanpa agen: daftar + filter dropdown. `initialCat` dari kategori di Beranda (/search?cat=…). */
export function BrowseView({ onAgent, initialCat = null }: { onAgent: (q: string) => void; initialCat?: CategoryCode | null }) {
  const { listedServices: allServices, area, reviews, isFull, myLoc } = useStore();
  const [active, setActiveN] = useState<number | null>(null);
  const wide = useWide();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryCode | null>(initialCat);
  // Peta di kanan bisa ditutup; pilihan diingat di perangkat ini.
  const [mapOpen, setMapOpenState] = useState(() => typeof window === "undefined" || localStorage.getItem(MAP_KEY) !== "0");
  const setMapOpen = (v: boolean) => {
    setMapOpenState(v);
    try {
      localStorage.setItem(MAP_KEY, v ? "1" : "0");
    } catch {}
  };
  const catOpts: SelectOption<CategoryCode | null>[] = [{ value: null, label: "Semua kategori" }, ...CATEGORIES.map((c) => ({ value: c.code as CategoryCode, label: c.label, icon: <CatIcon code={c.code} size={15} /> }))];
  const areaOpts: SelectOption<AreaCode | "all">[] = [...AREAS.map((a) => ({ value: a.code as AreaCode | "all", label: `Sekitar ${a.label}` })), { value: "all", label: "Semua area" }];
  const [where, setWhere] = useState<AreaCode | "all">(area);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [openNow, setOpenNow] = useState(false);
  const [pickup, setPickup] = useState(false);
  const [sort, setSort] = useState<Sort>("near");

  const results = useMemo(() => {
    const base = where === "all" ? allServices.map((service) => ({ service })) : searchServices(allServices, { ...EMPTY_FILTERS, areas: [where] }, where);
    const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
    const me = where === "all" || where === area ? myLoc : AREA_CENTER[where];
    const rating = (pid: string) => {
      const rs = [...reviews.filter((r) => r.providerId === pid), ...seedReviews(pid)];
      return rs.length ? rs.reduce((a, r) => a + r.stars, 0) / rs.length : 0;
    };
    return base
      .map((r) => r.service)
      .filter((s) => !cat || s.category === cat)
      .filter((s) => !words.length || words.every((w) => `${s.title} ${s.description} ${provider(s.providerId).name}`.toLowerCase().includes(w)))
      .filter((s) => maxPrice == null || (priceFrom(s) ?? Infinity) <= maxPrice)
      .filter((s) => !openNow || (isOpenAt(s.schedule) === true && !isFull(s.id)))
      .filter((s) => !pickup || s.pickup === true)
      .map((s) => ({ s, km: distanceKm(me, serviceLocation(s)), price: priceFrom(s) ?? Infinity, rating: rating(s.providerId) }))
      .sort((a, b) => (sort === "cheap" ? a.price - b.price : sort === "rating" ? b.rating - a.rating || a.km - b.km : a.km - b.km));
  }, [allServices, area, myLoc, where, q, cat, maxPrice, openNow, pickup, sort, reviews, isFull]);

  const filtered = !!(q || cat || maxPrice || openNow || pickup);
  const center = where === "all" || where === area ? myLoc : AREA_CENTER[where];
  const pins: Pin[] = useMemo(
    () =>
      results
        .map((r, i) => ({ ...r, n: i + 1 }))
        .filter((r) => r.km <= 4)
        .slice(0, 20)
        .map(({ s, n }) => { const loc = serviceLocation(s); return { n, id: s.id, lat: loc.lat, lng: loc.lng, title: s.title }; }),
    [results],
  );
  const onMap = new Set(pins.map((p) => p.n));
  const pick = (n: number) => {
    setActiveN(n);
    const id = results[n - 1]?.s.id;
    if (id) document.getElementById(`svc-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const clear = () => (setQ(""), setCat(null), setMaxPrice(null), setOpenNow(false), setPickup(false));

  return (
    <div className={`browse-layout${wide && !mapOpen ? " no-map" : ""}`}>
    <div className="browse-filters">
      <div className="browse-top">
      <label className="browse-search">
        <Search size={18} className="muted flex-none" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari jasa atau nama penyedia" aria-label="Cari jasa" enterKeyHint="search" />
        {q && (
          <button type="button" className="icon-btn" onClick={() => setQ("")} aria-label="Hapus kata kunci">
            <X size={15} />
          </button>
        )}
      </label>
      <button type="button" className="agent-launch" onClick={() => onAgent(q)}>
        <Sparkles size={17} aria-hidden /> Agen<span className="agent-launch-more"> Cari</span>
      </button>
      {wide && !mapOpen && (
        <button type="button" className="map-launch" onClick={() => setMapOpen(true)} aria-label="Tampilkan peta" title="Tampilkan peta">
          <MapIcon size={18} />
        </button>
      )}
      </div>
      <div className="browse-dd" role="group" aria-label="Filter">
        <Select label="Kategori" value={cat} options={catOpts} onChange={setCat} />
        <Select label="Area" value={where} options={areaOpts} onChange={setWhere} />
        <Select label="Harga maksimal" value={maxPrice} options={PRICE_OPTS} onChange={setMaxPrice} />
        <Select label="Jam buka" value={openNow} options={OPEN_OPTS} onChange={setOpenNow} />
        <Select label="Antar-jemput" value={pickup} options={PICKUP_OPTS} onChange={setPickup} />
        <Select label="Urutkan" value={sort} options={SORTS} onChange={setSort} />
      </div>
      <div className="flex items-center gap-2 text-sm">
        <span className="muted">{results.length} jasa</span>
        {filtered && (
          <button className="link" onClick={clear}>
            Hapus filter
          </button>
        )}
      </div>
      {results.length === 0 ? (
        <Empty icon={<Search size={24} />} title="Belum ada jasa yang cocok">
          <div className="flex flex-wrap justify-center gap-2 mt-3">
            <Link href={`/need/new${q ? `?text=${encodeURIComponent(q)}` : ""}`} className="btn btn-sm btn-soft">
              <Megaphone size={14} /> Posting kebutuhan
            </Link>
            <button className="btn btn-sm" onClick={() => onAgent(q)}>
              <Sparkles size={14} /> Tanya Agen Cari
            </button>
          </div>
        </Empty>
      ) : (
        <div className="list">
          {results.map(({ s, km }, i) => (
            <Fragment key={s.id}>
              {/* Urut terdekat: bagi jadi "Sekitar kamu" dan "Lebih jauh" (pengganti papan Sekitar). */}
              {sort === "near" && i === 0 && km <= NEAR_KM && <h2 className="section-title">Sekitar kamu · ≤ {NEAR_KM} km</h2>}
              {sort === "near" && km > NEAR_KM && (i === 0 || results[i - 1].km <= NEAR_KM) && <h2 className="section-title mt-3">Lebih jauh</h2>}
              <div id={`svc-${s.id}`} className={`browse-hit${active === i + 1 ? " on" : ""}`} onMouseEnter={() => setActiveN(i + 1)}>
                {onMap.has(i + 1) && <span className="browse-num" aria-hidden>{i + 1}</span>}
                <ServiceCard s={s} compact />
              </div>
            </Fragment>
          ))}
        </div>
      )}
    </div>
    {wide && mapOpen && (
    <aside className="browse-map" aria-label="Peta hasil">
      <div className="browse-map-head">
        <MapIcon size={15} /> <span className="flex-1 min-w-0 truncate">{pins.length} jasa dalam 4 km dari {where === "all" ? "lokasimu" : AREAS.find((a) => a.code === where)?.label ?? where}</span>
        <button type="button" className="map-close" onClick={() => setMapOpen(false)} aria-label="Tutup peta" title="Tutup peta">
          <PanelRightClose size={16} /> Tutup
        </button>
      </div>
      <ResultsMap user={center} pins={pins} phase="found" routes={false} active={active} onPick={pick} />
    </aside>
    )}
    </div>
  );
}
