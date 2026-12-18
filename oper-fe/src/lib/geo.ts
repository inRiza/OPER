import type { LatLng } from "@oper/be/domain";

// Nominatim (OpenStreetMap): nama jalan untuk sebuah titik. Dipanggil dari browser, hasil di-cache per ±10 m.
export const NOMINATIM = "https://nominatim.openstreetmap.org";
const addrCache = new Map<string, string | null>();

export async function reverseName(p: LatLng): Promise<string | null> {
  const key = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`;
  if (addrCache.has(key)) return addrCache.get(key)!;
  try {
    const r = await fetch(`${NOMINATIM}/reverse?format=jsonv2&zoom=17&accept-language=id&lat=${p.lat}&lon=${p.lng}`, { signal: AbortSignal.timeout(6000) });
    const d = (await r.json()) as { address?: Record<string, string> };
    const a = d.address ?? {};
    const name = [a.road ?? a.pedestrian ?? a.neighbourhood, a.suburb ?? a.village ?? a.quarter ?? a.city_district].filter(Boolean).join(", ") || null;
    addrCache.set(key, name);
    return name;
  } catch {
    return null;
  }
}
