import type { Service } from "@oper/be/seed";

/**
 * Pesanan dari tombol "Pesan sekarang" (atau dari penawaran yang disetujui lewat Agen Cari).
 * Status tidak disimpan sebagai teks, tapi DIHITUNG dari waktu, supaya tetap benar setelah halaman dimuat ulang.
 *
 * Penjual menerima dari akunnya sendiri (tidak ada penerimaan otomatis). Setelah diterima, bila penjual datang ke pengguna,
 * dia berangkat 1,5 dtk kemudian dan perjalanannya disimulasikan (dipercepat menjadi DUR ms).
 */
export type Order = {
  id: string;
  serviceId: string;
  convId: string;
  createdAt: number;
  acceptAt: number;
  /** Penjual datang ke lokasi pengguna (jemput/antar) → dilacak di peta. */
  comes: boolean;
  /** Mulai perjalanan (null bila pengguna yang datang ke penjual). */
  startAt: number | null;
  dur: number;
  price: number | null;
  unit: string | null;
  doneAt: number | null;
  /** Penyedia live menolak pesanan ini. */
  declined?: boolean;
};


export const DEPART_AFTER = 1500;
export const DUR = 40000;

export type OrderPhase = "waiting" | "accepted" | "otw" | "arrived" | "visit" | "done";

/** Jasa yang penyedianya datang ke pengguna: antar-jemput, jastip, angkut, tebengan. */
export const comesToUser = (s: Service) => s.pickup === true || ["jastip", "angkut", "tebengan"].includes(s.category);

export const verbFor = (s: Service) =>
  ({ laundry: "menjemput cucianmu", jastip: "mengantar titipanmu", angkut: "mengangkut barangmu", tebengan: "menjemputmu" })[s.category as string] ?? "menuju lokasimu";

export function orderPhase(o: Order, now: number): OrderPhase {
  if (o.doneAt) return "done";
  if (now < o.acceptAt) return "waiting";
  if (!o.comes || o.startAt == null) return "visit";
  if (now < o.startAt) return "accepted";
  if (now < o.startAt + o.dur) return "otw";
  return "arrived";
}

/** 0..1 sepanjang perjalanan */
export const tripProgress = (o: Order, now: number) => (o.startAt == null ? 0 : Math.min(1, Math.max(0, (now - o.startAt) / o.dur)));

type P = [number, number];
const segKm = (a: P, b: P) => {
  const R = 6371;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

export const pathKm = (path: P[]) => path.slice(1).reduce((km, p, i) => km + segKm(path[i], p), 0);

/** Titik di jalur setelah menempuh pecahan `p` dari total panjang. */
export function pointAt(path: P[], p: number): { lat: number; lng: number } {
  if (path.length < 2 || p <= 0) return { lat: path[0][0], lng: path[0][1] };
  let left = pathKm(path) * Math.min(1, p);
  for (let i = 1; i < path.length; i++) {
    const d = segKm(path[i - 1], path[i]);
    if (left <= d || i === path.length - 1) {
      const k = d ? Math.min(1, left / d) : 1;
      return { lat: path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k, lng: path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k };
    }
    left -= d;
  }
  const last = path[path.length - 1];
  return { lat: last[0], lng: last[1] };
}

/** Perkiraan waktu tempuh nyata (menit) dengan kecepatan rata-rata motor di kota. */
export const etaMinutes = (km: number) => Math.max(3, Math.round((km / 18) * 60));
