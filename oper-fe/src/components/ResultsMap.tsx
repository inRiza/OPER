"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import type { LatLng } from "@oper/be/domain";

export type Pin = { n: number; id: string; lat: number; lng: number; title: string };
/** idle: hanya lokasi pengguna · scan: radar memindai sekitar · found: pin muncul satu per satu */
export type MapPhase = "idle" | "scan" | "found";
/** Pelacakan penyedia yang sedang menuju pengguna (jalur + posisi saat ini). */
export type Track = { path: [number, number][]; pos: LatLng; label: string; arrived: boolean };

// Tile OSM standar; dibuat netral (abu-abu / gelap) lewat filter CSS di .map-box.
const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
// Rute jalan dari server demo OSRM (gratis, untuk prototipe). Gagal → garis lurus.
const OSRM = "https://router.project-osrm.org/route/v1/driving";
const ROUTES_MAX = 3;
const DROP_GAP = 180;
const PAD = 40;
const TOP = 72;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const routeCache = new Map<string, [number, number][]>();
const COURIER = `<span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V14l-3-3 4-3 2 3h2"/></svg></span>`;

export async function roadPath(a: LatLng, b: LatLng): Promise<[number, number][] | null> {
  const key = `${a.lat.toFixed(5)},${a.lng.toFixed(5)}>${b.lat.toFixed(5)},${b.lng.toFixed(5)}`;
  const hit = routeCache.get(key);
  if (hit) return hit;
  try {
    const r = await fetch(`${OSRM}/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(5000) });
    const d = (await r.json()) as { routes?: { geometry: { coordinates: [number, number][] } }[] };
    const coords = d.routes?.[0]?.geometry.coordinates;
    if (!coords?.length) return null;
    const path = coords.map(([lng, lat]): [number, number] => [lat, lng]);
    routeCache.set(key, path);
    return path;
  } catch {
    return null;
  }
}

/** Gambar garis seolah sedang ditarik dari titik awal ke tujuan. */
function animateDraw(line: Leaflet.Polyline, ms: number, delay: number) {
  const el = line.getElement() as SVGPathElement | undefined;
  if (!el || typeof el.getTotalLength !== "function") return;
  const len = el.getTotalLength();
  el.style.strokeDasharray = `${len}`;
  el.style.strokeDashoffset = `${len}`;
  el.getBoundingClientRect();
  el.style.transition = `stroke-dashoffset ${ms}ms cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms`;
  el.style.strokeDashoffset = "0";
  setTimeout(() => {
    el.style.strokeDasharray = "";
    el.style.transition = "";
  }, ms + delay + 50);
}

type Props = {
  user: LatLng;
  pins: Pin[];
  phase: MapPhase;
  routes: boolean;
  active: number | null;
  onPick: (n: number) => void;
  dark: boolean;
  /** Tinggi area bawah yang tertutup sheet (px). Pin & pusat peta digeser ke area yang terlihat. */
  inset?: number;
  track?: Track | null;
  className?: string;
};

export function ResultsMap({ user, pins, phase, routes, active, onPick, dark, inset = 0, track = null, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const userLayer = useRef<Leaflet.LayerGroup | null>(null);
  const pinLayer = useRef<Leaflet.LayerGroup | null>(null);
  const routeLayer = useRef<Leaflet.LayerGroup | null>(null);
  const trackLayer = useRef<Leaflet.LayerGroup | null>(null);
  const courier = useRef<Leaflet.Marker | null>(null);
  const lines = useRef<Map<number, Leaflet.Polyline>>(new Map());
  const dropped = useRef("");
  const routed = useRef("");
  const tracked = useRef("");
  const bounds = useRef<Leaflet.LatLngBounds | null>(null);
  const insetRef = useRef(inset);
  const pick = useRef(onPick);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    pick.current = onPick;
    insetRef.current = inset;
  });

  const pinKey = pins.map((p) => p.id).join(",");
  const pad = () => ({ paddingTopLeft: [PAD, TOP] as [number, number], paddingBottomRight: [PAD, insetRef.current + PAD] as [number, number], maxZoom: 16 });
  /** Pusat peta supaya titik `ll` tampil di tengah area yang tidak tertutup sheet. */
  const centerFor = (m: Leaflet.Map, ll: LatLng, zoom: number) => m.unproject(m.project([ll.lat, ll.lng], zoom).add([0, insetRef.current / 2]), zoom);

  useEffect(() => {
    let dead = false;
    import("leaflet").then((mod) => {
      if (dead || !box.current) return;
      const lib = (mod as unknown as { default?: typeof Leaflet }).default ?? (mod as typeof Leaflet);
      L.current = lib;
      const m = lib.map(box.current, { scrollWheelZoom: true, attributionControl: false, zoomControl: false });
      lib.control.zoom({ position: "topright" }).addTo(m);
      lib.control.attribution({ position: "topleft", prefix: false }).addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>').addTo(m);
      lib.tileLayer(TILE, { maxZoom: 19 }).addTo(m);
      m.setView([user.lat, user.lng], 15);
      m.setView(centerFor(m, user, 15), 15);
      routeLayer.current = lib.layerGroup().addTo(m);
      trackLayer.current = lib.layerGroup().addTo(m);
      userLayer.current = lib.layerGroup().addTo(m);
      pinLayer.current = lib.layerGroup().addTo(m);
      map.current = m;
      setReady(true);
    });
    return () => {
      dead = true;
      map.current?.remove();
      map.current = null;
    };
    // peta dibuat sekali; posisi diatur oleh effect di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lokasi pengguna + radar saat memindai
  useEffect(() => {
    const lib = L.current;
    const m = map.current;
    if (!ready || !lib || !m || !userLayer.current) return;
    userLayer.current.clearLayers();
    if (phase === "scan") {
      bounds.current = null;
      lib.marker([user.lat, user.lng], { icon: lib.divIcon({ className: "map-radar", html: "<span><i></i><i></i><i></i><b></b></span>", iconSize: [280, 280] }), interactive: false, keyboard: false }).addTo(userLayer.current);
      m.flyTo(centerFor(m, user, 15), 15, { duration: 0.8 });
    } else if (phase === "idle" && !track) {
      bounds.current = null;
      m.setView(centerFor(m, user, 15), 15);
    }
    lib.marker([user.lat, user.lng], { icon: lib.divIcon({ className: "map-me", html: "<span></span>", iconSize: [18, 18] }), keyboard: false })
      .bindTooltip("Lokasimu", { direction: "top", offset: [0, -10] })
      .addTo(userLayer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, phase, user]);

  // Pin hasil: jatuh satu per satu saat pertama muncul, lalu peta menyesuaikan
  useEffect(() => {
    const lib = L.current;
    const m = map.current;
    if (!ready || !lib || !m || !pinLayer.current) return;
    pinLayer.current.clearLayers();
    if (phase !== "found") {
      dropped.current = "";
      return;
    }
    const fresh = dropped.current !== `${user.lat},${user.lng}|${pinKey}`;
    pins.forEach((p, i) => {
      const style = fresh ? ` style="animation-delay:${i * DROP_GAP}ms"` : "";
      lib.marker([p.lat, p.lng], {
        icon: lib.divIcon({ className: `map-pin${fresh ? " drop" : ""}${active === p.n ? " on" : ""}`, html: `<span${style}>${p.n}</span>`, iconSize: [28, 28] }),
        title: p.title,
        zIndexOffset: active === p.n ? 1000 : 0,
      })
        .bindTooltip(esc(p.title), { direction: "top", offset: [0, -16] })
        .on("click", () => pick.current(p.n))
        .addTo(pinLayer.current!);
    });
    if (fresh) {
      dropped.current = `${user.lat},${user.lng}|${pinKey}`;
      const pts: [number, number][] = [[user.lat, user.lng], ...pins.map((p): [number, number] => [p.lat, p.lng])];
      if (pts.length > 1 && !track) {
        bounds.current = lib.latLngBounds(pts);
        m.flyToBounds(bounds.current, { ...pad(), duration: 0.9 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, phase, pinKey, user, active]);

  // Jalur jalan dari lokasi pengguna ke pin terdekat, digambar bergantian
  const tracking = !!track;
  useEffect(() => {
    const lib = L.current;
    if (!ready || !lib || !routeLayer.current) return;
    const key = `${user.lat},${user.lng}|${pinKey}`;
    if (!routes || phase !== "found" || tracking) {
      routeLayer.current.clearLayers();
      lines.current.clear();
      routed.current = "";
      return;
    }
    if (routed.current === key) return;
    routed.current = key;
    routeLayer.current.clearLayers();
    lines.current.clear();
    let dead = false;
    pins.slice(0, ROUTES_MAX).forEach(async (p, i) => {
      const road = await roadPath(user, p);
      if (dead || !routeLayer.current) return;
      const path = road ?? [[user.lat, user.lng], [p.lat, p.lng]];
      const line = lib.polyline(path, { className: `map-route${i === 0 ? " first" : ""}${road ? "" : " straight"}`, weight: 4, opacity: 0.9, interactive: false }).addTo(routeLayer.current);
      lines.current.set(p.n, line);
      animateDraw(line, 1100, i * 350);
    });
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, routes, phase, pinKey, user, tracking]);

  // Sorot jalur pin yang aktif
  useEffect(() => {
    lines.current.forEach((line, n) => {
      const el = line.getElement();
      el?.classList.toggle("on", n === active);
      if (n === active) line.bringToFront();
    });
  }, [active, routes, pinKey]);

  // Pelacakan: jalur penuh + penanda penyedia yang bergerak; peta mengikuti penyedia
  useEffect(() => {
    const lib = L.current;
    const m = map.current;
    if (!ready || !lib || !m || !trackLayer.current) return;
    if (!track) {
      trackLayer.current.clearLayers();
      courier.current = null;
      tracked.current = "";
      return;
    }
    const key = `${track.path.length}:${track.path[0]?.join(",")}`;
    if (tracked.current !== key) {
      tracked.current = key;
      trackLayer.current.clearLayers();
      const line = lib.polyline(track.path, { className: "map-track", weight: 5, interactive: false }).addTo(trackLayer.current);
      animateDraw(line, 900, 0);
      courier.current = lib
        .marker([track.pos.lat, track.pos.lng], { icon: lib.divIcon({ className: "map-courier", html: COURIER, iconSize: [34, 34] }), zIndexOffset: 2000, keyboard: false })
        .bindTooltip(esc(track.label), { direction: "top", offset: [0, -18], permanent: true, className: "map-courier-tip" })
        .addTo(trackLayer.current);
      bounds.current = lib.latLngBounds(track.path);
      m.flyToBounds(bounds.current, { ...pad(), duration: 0.9 });
      return;
    }
    courier.current?.setLatLng([track.pos.lat, track.pos.lng]);
    courier.current?.getElement()?.classList.toggle("arrived", track.arrived);
    courier.current?.setTooltipContent(esc(track.label));
  }, [ready, track]);

  // Sheet ditarik → sesuaikan ulang ke area peta yang masih terlihat
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const m = map.current;
      if (!m) return;
      m.invalidateSize();
      if (bounds.current) m.flyToBounds(bounds.current, { ...pad(), duration: 0.35 });
      else m.panTo(centerFor(m, user, m.getZoom()), { duration: 0.35 });
    }, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, inset]);

  useEffect(() => {
    if (!ready || !box.current) return;
    // Area peta berubah ukuran (dibuka/dilipat) → sesuaikan ulang setelah animasi berhenti
    let t: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      map.current?.invalidateSize();
      clearTimeout(t);
      t = setTimeout(() => {
        const m = map.current;
        if (!m || !box.current?.clientHeight) return;
        m.invalidateSize();
        if (bounds.current) m.fitBounds(bounds.current, { ...pad(), animate: true });
        else m.setView(centerFor(m, user, m.getZoom()), m.getZoom(), { animate: true });
      }, 200);
    });
    ro.observe(box.current);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return <div ref={box} data-dark={dark || undefined} className={`map-box ${className}`} role="region" aria-label="Peta" />;
}
