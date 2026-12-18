export const CATEGORIES = [
  { code: "tebengan", label: "Tebengan", icon: "Car" },
  { code: "jastip", label: "Jastip & antar", icon: "ShoppingBag" },
  { code: "angkut", label: "Angkut/pindahan", icon: "Truck" },
  { code: "laundry", label: "Laundry", icon: "Shirt" },
  { code: "bersih", label: "Bersih-bersih", icon: "Sparkles" },
  { code: "servis", label: "Servis HP/laptop", icon: "Laptop" },
  { code: "tukang", label: "Tukang", icon: "Hammer" },
  { code: "les", label: "Les/tutoring", icon: "GraduationCap" },
  { code: "print", label: "Print & jilid", icon: "Printer" },
  { code: "jahit", label: "Jahit & permak", icon: "Scissors" },
  { code: "lainnya", label: "Jasa lainnya", icon: "Ellipsis" },
] as const;

export type CategoryCode = (typeof CATEGORIES)[number]["code"];
/** 10 kategori utama (tanpa "Jasa lainnya"): untuk ubin Beranda, landing, dan pilihan minat peminta. */
export const MAIN_CATEGORIES = CATEGORIES.filter((c) => c.code !== "lainnya");

export const AREAS = [
  { code: "ganesha", label: "Ganesha/Tamansari", near: ["dago", "pelesiran", "cisitu"] },
  { code: "dago", label: "Dago", near: ["ganesha", "cigadung", "tubagus", "sekeloa"] },
  { code: "cisitu", label: "Cisitu/Lebak Gede", near: ["sekeloa", "ganesha", "tubagus"] },
  { code: "sekeloa", label: "Sekeloa", near: ["cisitu", "dago", "tubagus"] },
  { code: "tubagus", label: "Tubagus Ismail", near: ["sekeloa", "dago", "cisitu"] },
  { code: "pelesiran", label: "Pelesiran", near: ["ganesha"] },
  { code: "cigadung", label: "Cigadung", near: ["dago"] },
  { code: "jatinangor", label: "Jatinangor", near: [] },
] as const;

export type AreaCode = (typeof AREAS)[number]["code"];

export const catLabel = (c: string) => CATEGORIES.find((x) => x.code === c)?.label ?? c;
export const areaLabel = (a: string) => AREAS.find((x) => x.code === a)?.label ?? a;
export const areaShort = (a: string) => areaLabel(a).split("/")[0];

export function withNeighbors(areas: string[]): string[] {
  const out = new Set(areas);
  for (const a of areas) AREAS.find((x) => x.code === a)?.near.forEach((n) => out.add(n));
  return [...out];
}

export function isNeighborOnly(serviceAreas: string[], mine: string) {
  return !serviceAreas.includes(mine) && withNeighbors([mine]).some((a) => serviceAreas.includes(a));
}

export type Slot = { dow: number; start: string; end: string };

const DAY = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function isOpenAt(schedule: Slot[] | null, d = new Date()): boolean | null {
  if (!schedule) return null;
  const hm = d.getHours() * 60 + d.getMinutes();
  return schedule.some((s) => {
    if (s.dow !== d.getDay()) return false;
    const [sh, sm] = s.start.split(":").map(Number);
    const [eh, em] = s.end.split(":").map(Number);
    return hm >= sh * 60 + sm && hm < eh * 60 + em;
  });
}

export function scheduleText(schedule: Slot[] | null): string {
  if (!schedule || !schedule.length) return "Tidak disebut";
  const byTime = new Map<string, number[]>();
  for (const s of schedule) {
    const k = `${s.start}–${s.end}`;
    byTime.set(k, [...(byTime.get(k) ?? []), s.dow]);
  }
  return [...byTime.entries()]
    .map(([t, days]) => {
      const sorted = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
      const contiguous = sorted.length > 2 && sorted.every((d, i) => i === 0 || (d - sorted[i - 1] + 7) % 7 === 1);
      const label = contiguous ? `${DAY[sorted[0]]}–${DAY[sorted[sorted.length - 1]]}` : sorted.map((d) => DAY[d]).join(", ");
      return `${label} ${t.replace(/:00/g, ".00")}`;
    })
    .join("; ");
}

export const week = (days: number[], start: string, end: string): Slot[] => days.map((dow) => ({ dow, start, end }));

export const rupiah = (n: number) => "Rp" + new Intl.NumberFormat("id-ID").format(Math.round(n));
export const rb = (n: number) => (n >= 1000 && n % 1000 === 0 ? `${n / 1000}rb` : rupiah(n));

export function timeAgo(ts: number, now = Date.now()) {
  const m = Math.max(0, Math.round((now - ts) / 60000));
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} mnt`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam`;
  return `${Math.round(h / 24)} hr`;
}

export const initials = (name: string) =>
  name
    .replace(/^(Bu|Pak|Kak|Mas|Mbak)\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/**
 * Jasa yang tidak diizinkan di Oper: kecurangan akademik, barang/zat terlarang, judi, seks komersial,
 * peretasan, dan jual-beli akun/data. Dipakai saat posting kebutuhan, terbit layanan, dan semua agen.
 */
export const BANNED =
  /\b(joki|titip absen|absen(?:in)? titip|kerjain tugas|kerjakan tugas(?:ku| saya)?|bikinin tugas|ngerjain tugas|jasa tugas|jasa skripsi|bikinin skripsi|kerjain skripsi|bocoran soal|kunci jawaban ujian|obat keras|obat aborsi|narkoba|ganja|sabu|tramadol|senjata api|judi|judol|slot gacor|togel|open bo|pijat plus|prostitusi|jual akun|akun premium|kredensial|jasa hack|retas akun|bobol akun|jual data|data pribadi orang)\b/i;
export type LatLng = { lat: number; lng: number };

export const AREA_CENTER: Record<AreaCode, LatLng> = {
  ganesha: { lat: -6.8915, lng: 107.6107 },
  dago: { lat: -6.8853, lng: 107.6135 },
  cisitu: { lat: -6.8786, lng: 107.6118 },
  sekeloa: { lat: -6.8826, lng: 107.6195 },
  tubagus: { lat: -6.8823, lng: 107.6235 },
  pelesiran: { lat: -6.8955, lng: 107.6066 },
  cigadung: { lat: -6.8707, lng: 107.6232 },
  jatinangor: { lat: -6.9285, lng: 107.7726 },
};

export function nearestArea(p: LatLng): AreaCode {
  return (Object.entries(AREA_CENTER) as [AreaCode, LatLng][]).sort((a, b) => distanceKm(a[1], p) - distanceKm(b[1], p))[0][0];
}
/** Batas wilayah yang diterima sebagai lokasi (Bandung Raya s.d. Jatinangor). */
export const LOC_BOUNDS = { south: -7.15, north: -6.7, west: 107.4, east: 107.95 };
/** Area layanan dianggap mencakup titik dalam radius ini dari pusat area terdekat. */
export const COVER_KM = 3;

export function isLatLng(v: unknown): v is LatLng {
  const p = v as LatLng;
  return !!p && typeof p.lat === "number" && typeof p.lng === "number" && Number.isFinite(p.lat) && Number.isFinite(p.lng);
}
export function inBounds(p: LatLng) {
  return p.lat >= LOC_BOUNDS.south && p.lat <= LOC_BOUNDS.north && p.lng >= LOC_BOUNDS.west && p.lng <= LOC_BOUNDS.east;
}
/** Area terdekat + jaraknya; `covered` = masih di dalam jangkauan area layanan Oper. */
export function areaOf(p: LatLng) {
  const area = nearestArea(p);
  const km = distanceKm(AREA_CENTER[area], p);
  return { area, km, covered: km <= COVER_KM };
}

/**
 * Lokasi layanan di peta dan untuk jarak. Penyedia yang menandai titik usahanya di peta memakai titik itu
 * (dibulatkan ±100 m demi privasi); penyedia contoh tanpa titik memakai perkiraan di sekitar area pertamanya.
 */
export function serviceLocation(s: { id: string; areas: readonly AreaCode[]; loc?: LatLng | null }): LatLng {
  if (s.loc && isLatLng(s.loc)) return s.loc;
  const base = AREA_CENTER[s.areas[0] ?? "ganesha"];
  let h = 2166136261;
  for (const c of s.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const dx = ((h & 0xffff) / 0xffff - 0.5) * 0.0055;
  const dy = (((h >>> 16) & 0xffff) / 0xffff - 0.5) * 0.0055;
  return { lat: base.lat + dy, lng: base.lng + dx };
}

export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export const kmText = (km: number) => (km < 1 ? `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m` : `${km.toFixed(1).replace(".", ",")} km`);
