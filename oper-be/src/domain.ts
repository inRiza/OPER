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
] as const;

export type CategoryCode = (typeof CATEGORIES)[number]["code"];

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
    .join(" · ");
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

export const BANNED = /\b(joki|titip absen|obat keras|jual akun|akun premium|kredensial)\b/i;
