"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { Map as MapIcon, Megaphone, Search, Sparkles, X } from "lucide-react";
import { AREAS, AREA_CENTER, CATEGORIES, distanceKm, isOpenAt, serviceLocation, type AreaCode, type CategoryCode } from "@oper/be/domain";
import { EMPTY_FILTERS, searchServices } from "@oper/be/search";
import { priceFrom, provider } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { ResultsMap, type Pin } from "@/components/ResultsMap";
import { ServiceCard } from "@/components/ServiceCard";
import { Empty } from "@/components/ui";
import { seedReviews } from "@/lib/portfolio";
import { useStore } from "@/lib/store";

type Sort = "near" | "cheap" | "rating";
const PRICES = [10000, 25000, 50000, 100000];

const WIDE = "(min-width: 1200px)";
const subscribeWide = (cb: () => void) => {
  const m = window.matchMedia(WIDE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** Peta hanya dipasang di layar lebar; di HP elemen peta tidak dirender sama sekali. */
const useWide = () => useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches, () => false);

export function BrowseView({ onAgent }: { onAgent: (q: string) => void }) {
  const { listedServices: allServices, area, reviews, isFull, myLoc } = useStore();
  const [active, setActiveN] = useState<number | null>(null);
  const wide = useWide();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryCode | null>(null);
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
    <div className="browse-layout">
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
      </div>
      <div className="browse-row" role="group" aria-label="Kategori">
        <button className="chip chip-sm" aria-pressed={!cat} onClick={() => setCat(null)}>
          Semua
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.code} className="chip chip-sm" aria-pressed={cat === c.code} onClick={() => setCat(cat === c.code ? null : c.code)}>
            <CatIcon code={c.code} size={14} /> {c.label}
          </button>
        ))}
      </div>
      <div className="browse-row" role="group" aria-label="Filter">
        <select className="browse-select" value={where} onChange={(e) => setWhere(e.target.value as AreaCode | "all")} aria-label="Area">
          {AREAS.map((a) => (
            <option key={a.code} value={a.code}>
              Sekitar {a.label}
            </option>
          ))}
          <option value="all">Semua area</option>
        </select>
        <select className="browse-select" value={maxPrice ?? ""} onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : null)} aria-label="Harga maksimal">
          <option value="">Harga berapa pun</option>
          {PRICES.map((p) => (
            <option key={p} value={p}>
              Mulai ≤ {p / 1000}rb
            </option>
          ))}
        </select>
        <button className="chip chip-sm" aria-pressed={openNow} onClick={() => setOpenNow(!openNow)}>
          Buka sekarang
        </button>
        <button className="chip chip-sm" aria-pressed={pickup} onClick={() => setPickup(!pickup)}>
          Antar-jemput
        </button>
        <select className="browse-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Urutkan">
          <option value="near">Terdekat</option>
          <option value="cheap">Termurah</option>
          <option value="rating">Rating tertinggi</option>
        </select>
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
          {results.map(({ s }, i) => (
            <div key={s.id} id={`svc-${s.id}`} className={`browse-hit${active === i + 1 ? " on" : ""}`} onMouseEnter={() => setActiveN(i + 1)}>
              {onMap.has(i + 1) && <span className="browse-num" aria-hidden>{i + 1}</span>}
              <ServiceCard s={s} compact />
            </div>
          ))}
        </div>
      )}
    </div>
    {wide && (
    <aside className="browse-map" aria-label="Peta hasil">
      <div className="browse-map-head">
        <MapIcon size={15} /> {pins.length} jasa dalam 4 km dari {where === "all" ? "lokasimu" : AREAS.find((a) => a.code === where)?.label ?? where}
      </div>
      <ResultsMap user={center} pins={pins} phase="found" routes={false} active={active} onPick={pick} />
    </aside>
    )}
    </div>
  );
}
