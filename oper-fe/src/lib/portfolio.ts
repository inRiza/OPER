import { catLabel } from "@oper/be/domain";
import { SERVICES, provider, type Service } from "@oper/be/seed";
import type { Review } from "./store";
import { photoFor } from "./photos";

// 🧪 Contoh galeri dan ulasan untuk penyedia seed. Penyedia nyata mengunggah foto sendiri.
const CAPTIONS: Record<string, string[]> = {
  laundry: ["Seprai & bed cover, wangi lavender", "Cucian 5 kg, lipat rapi", "Jemput di kos Sekeloa", "Setrika kemeja kerja", "Selimut tebal, kering 1 hari", "Antar balik sore"],
  angkut: ["Pindahan kos ke Cisitu", "Lemari 2 pintu, dibungkus", "Kasur + meja belajar", "Pikap pagi, 1 helper", "Kardus buku 12 dus", "Sampai lantai 3"],
  servis: ["Ganti pasta laptop, suhu turun", "Bersihin kipas, nggak berisik", "Install ulang + backup", "Ganti baterai HP", "Upgrade SSD 512 GB", "Keyboard laptop kena kopi"],
  tukang: ["Ganti keran bocor", "Pasang rak dinding", "Benerin pintu seret", "Cat ulang kamar kos", "Pasang lampu kamar mandi", "Saluran mampet beres"],
  les: ["Les kalkulus TPB", "Persiapan UTS fisika", "Belajar bareng 3 orang", "Latihan soal kimia", "Les bahasa Inggris", "Review tugas besar"],
  bersih: ["Kamar kos sebelum pindahan", "Kamar mandi kinclong", "Dapur kontrakan", "Bersih-bersih akhir semester", "Karpet divakum", "Jendela & teralis"],
  print: ["Jilid hard cover TA", "Print poster A2", "Jilid spiral 3 rangkap", "Print warna laporan", "Laminating KTM", "Fotokopi modul"],
  jahit: ["Permak celana jadi pas", "Ganti resleting jaket", "Kecilkan kemeja", "Pasang bet himpunan", "Jahit sobek tas", "Pendekin rok"],
  tebengan: ["Ganesha → Jatinangor pagi", "Bareng ke stasiun", "Pulang malam aman", "Ke Dago atas", "Antar ke bandara", "Rute tetap Jumat"],
  jastip: ["Titip makan siang", "Jastip pasar Simpang", "Ambil paket di pos", "Belanja bulanan kos", "Antar dokumen", "Beli obat apotek"],
};

const TONES = ["#c9d8b6", "#e6d3a3", "#b9cfd6", "#e3bfa8", "#cfc2dd", "#d6dcc0"];

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export type Shot = { id: string; caption: string; category: string; tone: string; daysAgo: number; serviceId: string; photo: string };

export function portfolio(providerId: string, services: Service[] = SERVICES): Shot[] {
  const mine = services.filter((s) => s.providerId === providerId);
  const out: Shot[] = [];
  mine.forEach((s) => {
    const key = Object.keys(CAPTIONS).find((k) => s.category.startsWith(k)) ?? "tukang";
    const caps = CAPTIONS[key];
    const n = mine.length > 1 ? 4 : 6;
    const base = hash(s.id);
    for (let i = 0; i < n; i++) {
      const h = hash(s.id + i);
      out.push({ id: `${s.id}-${i}`, caption: caps[(base + i) % caps.length], category: catLabel(s.category), tone: TONES[(base + i) % TONES.length], daysAgo: 2 + i * 5 + ((h >>> 3) % 5), serviceId: s.id, photo: photoFor(s.category, base + i, 400) });
    }
  });
  return out.sort((a, b) => a.daysAgo - b.daysAgo).slice(0, 9);
}

const NAMES = ["Nadia", "Fikri", "Salsa", "Bagas", "Rara", "Ilham", "Tiara", "Yoga", "Mega"];
const COMMENTS = ["Datang tepat waktu, hasilnya rapi.", "Harga sesuai yang disepakati di chat, nggak ada tambahan.", "Ramah dan cepat balas. Bakal pakai lagi.", "Sempat telat 15 menit tapi ngabarin dulu. Hasil oke.", "Detail banget, recommended buat anak kos.", "Komunikasi jelas dari awal sampai selesai."];
const TAGSETS = [["Tepat waktu", "Rapi"], ["Harga sesuai"], ["Ramah", "Tepat waktu"], ["Rapi"], ["Harga sesuai", "Ramah"]];

export function seedReviews(providerId: string): Review[] {
  const p = provider(providerId);
  const count = Math.min(5, Math.max(0, Math.round(p.recommendTotal / 10)));
  return Array.from({ length: count }, (_, i) => {
    const h = hash(providerId + i);
    const stars = p.recommendTotal && p.recommendYes / p.recommendTotal > 0.95 ? 5 - (h % 7 === 0 ? 1 : 0) : 4 + (h % 2);
    return { id: `seed-${providerId}-${i}`, providerId, by: NAMES[h % NAMES.length], stars, tags: TAGSETS[h % TAGSETS.length], comment: COMMENTS[(h >>> 2) % COMMENTS.length], at: Date.now() - (3 + i * 6 + (h % 5)) * 86400000 };
  });
}
