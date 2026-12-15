"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { BadgeCheck, Star } from "lucide-react";
import { AREA_CENTER, areaShort, catLabel, distanceKm, rb, serviceLocation } from "@oper/be/domain";
import { SERVICES, priceFrom, priceUnit, provider } from "@oper/be/seed";
import { photoFor } from "@/lib/photos";
import { Photo } from "@/components/Photo";

// Tile OpenStreetMap, diredam lewat CSS (.lm) jadi abu-abu kehijauan supaya pin jasa yang menonjol.
const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ME = AREA_CENTER.sekeloa;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function LandingMap({ decor = false }: { decor?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const markers = useRef(new Map<string, Leaflet.Marker>());
  const items = useMemo(
    () =>
      SERVICES.filter((s) => s.areas.some((a) => a !== "jatinangor"))
        .map((s, i) => ({ s, i, at: serviceLocation(s), price: priceFrom(s), unit: priceUnit(s), p: provider(s.providerId) }))
        .map((x) => ({ ...x, km: distanceKm(ME, x.at) }))
        .sort((a, b) => a.km - b.km)
        .slice(0, 9),
    [],
  );
  const [sel, setSel] = useState(items[0]?.s.id ?? null);
  const cur = items.find((x) => x.s.id === sel) ?? items[0];

  useEffect(() => {
    let map: Leaflet.Map | null = null;
    let dead = false;
    const ms = markers.current;
    import("leaflet").then((L) => {
      if (dead || !box.current) return;
      map = L.map(box.current, decor ? { zoomControl: false, scrollWheelZoom: false, dragging: false, touchZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false } : { zoomControl: false, scrollWheelZoom: false }).setView(decor ? [ME.lat - 0.0006, ME.lng - 0.0052] : [ME.lat - 0.0012, ME.lng - 0.0035], 16);
      L.tileLayer(TILE, { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
      if (!decor) L.control.zoom({ position: "bottomright" }).addTo(map);
      L.circle([ME.lat, ME.lng], { radius: 450, color: "#1f6e4a", weight: 1, opacity: 0.35, fillColor: "#1f6e4a", fillOpacity: 0.06 }).addTo(map);
      L.marker([ME.lat, ME.lng], { icon: L.divIcon({ className: "", html: '<span class="lm-me"><i></i></span>', iconSize: [22, 22], iconAnchor: [11, 11] }), interactive: false, keyboard: false }).addTo(map);
      for (const x of items) {
        const label = x.price != null ? `${rb(x.price)}${x.unit ? `/${esc(x.unit)}` : ""}` : esc(catLabel(x.s.category));
        const html = `<button type="button" class="lm-pin" aria-label="${esc(x.p.name)}, ${esc(catLabel(x.s.category))}"><img src="${photoFor(x.s.category, x.i, 64)}" alt="" />${label}</button>`;
        const m = L.marker([x.at.lat, x.at.lng], { icon: L.divIcon({ className: "", html, iconSize: undefined, iconAnchor: [0, 16] }), riseOnHover: true, interactive: !decor, keyboard: !decor }).addTo(map);
        m.on("click", () => setSel(x.s.id));
        ms.set(x.s.id, m);
      }
    });
    return () => {
      dead = true;
      ms.clear();
      map?.remove();
    };
  }, [items, decor]);

  useEffect(() => {
    markers.current.forEach((m, id) => {
      const el = m.getElement()?.querySelector(".lm-pin");
      el?.classList.toggle("on", id === sel);
      if (id === sel) m.setZIndexOffset(1000);
      else m.setZIndexOffset(0);
    });
  }, [sel]);

  if (decor) return <div ref={box} className="lm lm-decor lm-paper absolute inset-0" aria-hidden />;
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-line bg-subtle">
      <div ref={box} className="lm h-[420px] w-full sm:h-[520px]" aria-label="Peta jasa di sekitar Sekeloa" role="region" />
      <div className="pointer-events-none absolute left-3 top-3 z-[500] rounded-full bg-white/95 px-3 py-1.5 text-[12.5px] font-semibold shadow-[0_6px_20px_-10px_#17211c66] sm:left-4 sm:top-4">
        <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-moss align-middle" /> Kamu di Sekeloa, {items.filter((x) => x.km <= 1).length} jasa dalam 1 km
      </div>
      {cur && (
        <div className="absolute inset-x-3 bottom-3 z-[500] flex gap-3 rounded-[20px] bg-white p-3 shadow-[0_20px_40px_-18px_#17211c66] sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[340px]">
          <div className="h-[76px] w-[76px] shrink-0 overflow-hidden rounded-[14px]">
            <Photo src={photoFor(cur.s.category, cur.i, 200)} alt="" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-[14px] font-bold">
              <span className="truncate">{cur.p.name}</span> {cur.p.verified && <BadgeCheck size={14} className="shrink-0 text-moss" aria-label="Terverifikasi" />}
            </p>
            <p className="truncate text-[12.5px] text-muted">{cur.s.title}</p>
            <p className="mt-1.5 flex items-center gap-2 text-[12.5px]">
              {cur.p.recommendTotal > 0 && (
                <span className="inline-flex items-center gap-0.5 font-semibold">
                  <Star size={12} className="fill-[#e5a50a] text-[#e5a50a]" aria-hidden /> {(Math.round((cur.p.recommendYes / cur.p.recommendTotal) * 50) / 10).toLocaleString("id-ID")}
                </span>
              )}
              <span className="text-muted">
                {cur.km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km, {areaShort(cur.s.areas[0])}
              </span>
              {cur.price != null && <span className="ml-auto font-bold text-moss">{rb(cur.price)}</span>}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
