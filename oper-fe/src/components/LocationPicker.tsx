"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, LoaderCircle, LocateFixed, MapPin, Search, X } from "lucide-react";
import { NOMINATIM, reverseName } from "@/lib/geo";
import { AREA_CENTER, LOC_BOUNDS, areaLabel, areaOf, inBounds, kmText, type AreaCode, type LatLng } from "@oper/be/domain";

const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const VIEWBOX = `${LOC_BOUNDS.west},${LOC_BOUNDS.north},${LOC_BOUNDS.east},${LOC_BOUNDS.south}`;

type Place = { name: string; detail: string; loc: LatLng };
async function searchPlaces(q: string): Promise<Place[]> {
  const r = await fetch(`${NOMINATIM}/search?format=jsonv2&limit=6&countrycodes=id&accept-language=id&bounded=1&viewbox=${VIEWBOX}&q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(7000) });
  const d = (await r.json()) as { display_name: string; lat: string; lon: string; name?: string }[];
  return d
    .map((x) => {
      const parts = x.display_name.split(", ");
      return { name: x.name || parts[0], detail: parts.slice(1, 4).join(", "), loc: { lat: Number(x.lat), lng: Number(x.lon) } };
    })
    .filter((x) => inBounds(x.loc));
}

/**
 * Pilih titik di peta OpenStreetMap: ketuk peta, geser pin, cari alamat, atau pakai GPS.
 * Area Oper ditentukan otomatis dari titik (area terdekat), dan diberi peringatan bila di luar jangkauan.
 */
export function LocationPicker({ value, onChange, fallbackArea = "ganesha", label = "Tandai lokasimu", height = 240 }: { value: LatLng | null; onChange: (loc: LatLng) => void; fallbackArea?: AreaCode; label?: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const L = useRef<typeof Leaflet | null>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const marker = useRef<Leaflet.Marker | null>(null);
  const change = useRef(onChange);
  const [ready, setReady] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [gps, setGps] = useState<"idle" | "busy" | "denied">("idle");
  const [addr, setAddr] = useState<string | null>(null);
  useEffect(() => {
    change.current = onChange;
  });

  // Peta dibuat sekali.
  useEffect(() => {
    let dead = false;
    let ro: ResizeObserver | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];
    import("leaflet").then((mod) => {
      if (dead || !box.current) return;
      const lib = (mod as unknown as { default?: typeof Leaflet }).default ?? (mod as typeof Leaflet);
      L.current = lib;
      const start = value ?? AREA_CENTER[fallbackArea];
      const m = lib.map(box.current, { scrollWheelZoom: false, attributionControl: false, zoomControl: false, maxBounds: [[LOC_BOUNDS.south, LOC_BOUNDS.west], [LOC_BOUNDS.north, LOC_BOUNDS.east]], minZoom: 11 });
      lib.control.zoom({ position: "topright" }).addTo(m);
      lib.control.attribution({ position: "bottomleft", prefix: false }).addAttribution('&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>').addTo(m);
      lib.tileLayer(TILE, { maxZoom: 19 }).addTo(m);
      m.setView([start.lat, start.lng], value ? 16 : 14);
      m.on("click", (e: Leaflet.LeafletMouseEvent) => change.current({ lat: e.latlng.lat, lng: e.latlng.lng }));
      map.current = m;
      // Di dalam sheet/langkah yang beranimasi ukuran kotak berubah setelah peta dibuat.
      ro = new ResizeObserver(() => m.invalidateSize());
      ro.observe(box.current);
      // Animasi scale/transform tidak memicu ResizeObserver: ukur ulang setelah animasi masuk selesai.
      for (const ms of [250, 600]) timers.push(setTimeout(() => !dead && m.invalidateSize(), ms));
      setReady(true);
    });
    return () => {
      dead = true;
      ro?.disconnect();
      timers.forEach(clearTimeout);
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // Peta hanya dibuat sekali; titik berikutnya disinkronkan oleh efek di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sinkronkan pin dengan value.
  const key = value ? `${value.lat.toFixed(6)},${value.lng.toFixed(6)}` : "";
  useEffect(() => {
    const lib = L.current;
    const m = map.current;
    if (!ready || !lib || !m) return;
    if (!value) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    if (!marker.current) {
      const icon = lib.divIcon({ className: "loc-pin", html: "<span><i></i></span>", iconSize: [34, 44], iconAnchor: [17, 42] });
      marker.current = lib.marker([value.lat, value.lng], { icon, draggable: true, keyboard: false }).addTo(m);
      marker.current.on("dragend", () => {
        const p = marker.current!.getLatLng();
        change.current({ lat: p.lat, lng: p.lng });
      });
    } else marker.current.setLatLng([value.lat, value.lng]);
    if (!m.getBounds().pad(-0.15).contains([value.lat, value.lng])) m.flyTo([value.lat, value.lng], Math.max(m.getZoom(), 16), { duration: 0.6 });
    // Nama jalan untuk titik, ditunda supaya tidak membanjiri Nominatim saat pin digeser.
    let stop = false;
    const t = setTimeout(() => reverseName(value).then((n) => !stop && setAddr(n)), 600);
    return () => {
      stop = true;
      clearTimeout(t);
    };
    // key mewakili isi value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  // Pencarian alamat (ditunda 500 ms, min 3 huruf).
  useEffect(() => {
    if (q.trim().length < 3) return;
    let stop = false;
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const r = await searchPlaces(q.trim());
        if (!stop) setResults(r);
      } catch {
        if (!stop) setResults([]);
      } finally {
        if (!stop) setSearching(false);
      }
    }, 500);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [q]);

  const useGps = () => {
    if (!navigator.geolocation) return setGps("denied");
    setGps("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGps("idle");
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (!inBounds(p)) {
          setGps("denied");
          setAddr("Lokasimu sekarang di luar Bandung–Jatinangor. Tandai manual di peta.");
          return;
        }
        onChange(p);
      },
      () => setGps("denied"),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  };

  const info = value ? areaOf(value) : null;

  return (
    <div className="loc-picker">
      <div className="loc-tools">
        <div className="loc-search">
          <Search size={15} className="muted flex-none" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (e.target.value.trim().length < 3) setResults(null);
            }}
            placeholder="Cari jalan, kos, atau tempat"
            aria-label="Cari alamat"
          />
          {searching ? (
            <LoaderCircle size={15} className="spin muted" />
          ) : q ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => {
                setQ("");
                setResults(null);
              }}
            >
              <X size={15} className="muted" />
            </button>
          ) : null}
          <AnimatePresence>
            {results && (
              <motion.ul className="loc-results" role="listbox" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}>
                {results.length ? (
                  results.map((r) => (
                    <li key={`${r.loc.lat},${r.loc.lng}`}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => {
                          onChange(r.loc);
                          map.current?.flyTo([r.loc.lat, r.loc.lng], 17, { duration: 0.6 });
                          setResults(null);
                          setQ(r.name);
                        }}
                      >
                        <MapPin size={14} className="flex-none mt-0.5" />
                        <span className="min-w-0">
                          <b className="block truncate">{r.name}</b>
                          <span className="block truncate text-xs muted">{r.detail}</span>
                        </span>
                      </button>
                    </li>
                  ))
                ) : (
                  <li className="loc-empty">Tidak ketemu di Bandung–Jatinangor. Coba nama jalan atau tandai langsung di peta.</li>
                )}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
        <button type="button" className="loc-gps" onClick={useGps} disabled={gps === "busy"}>
          {gps === "busy" ? <LoaderCircle size={15} className="spin" /> : <LocateFixed size={15} />}
          <span>Lokasiku</span>
        </button>
      </div>

      <div className="loc-map" style={{ height }}>
        <div ref={box} className="map-box" role="application" aria-label={`${label}: ketuk peta atau geser pin`} />
        {!value && <div className="loc-hint">Ketuk peta untuk menandai titik</div>}
      </div>

      <div className="loc-status" aria-live="polite">
        {info ? (
          <>
            <span className="flex items-start gap-1.5 min-w-0">
              <MapPin size={14} className="flex-none mt-0.5 text-[var(--brand)]" />
              <span className="min-w-0">
                <b>{addr ?? "Titik ditandai"}</b>
                <span className="block text-xs muted">
                  Area Oper: {areaLabel(info.area)}
                  {info.covered ? "" : ` (±${kmText(info.km)} dari pusat area)`}
                </span>
              </span>
            </span>
            {!info.covered && (
              <span className="loc-warn">
                <AlertTriangle size={13} /> Di luar jangkauan utama Oper; penyedia mungkin belum ada di sini.
              </span>
            )}
          </>
        ) : (
          <span className="text-xs muted">{gps === "denied" ? "Izin lokasi ditolak atau tidak tersedia. Cari alamat atau ketuk peta." : "Ketuk peta, geser pin, cari alamat, atau pakai lokasimu sekarang."}</span>
        )}
      </div>
    </div>
  );
}
