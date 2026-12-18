import { week, type AreaCode, type CategoryCode, type LatLng, type Slot } from "./domain";

export type Provider = {
  id: string;
  name: string;
  verified: boolean;
  completed: number;
  recommendYes: number;
  recommendTotal: number;
  replyMin: number | null;
  joined: string;
  /** Area dasar penyedia (profil). */
  baseArea?: AreaCode | null;
  /** true = penyedia contoh tanpa akun (dibalas simulasi). */
  isSeed?: boolean;
  /** Titik usaha di peta (dibulatkan ±100 m). */
  loc?: LatLng | null;
};

export type Pkg = {
  name: string;
  priceMin: number | null;
  priceMax?: number | null;
  unit: string | null;
  note?: string;
  /** Yang sudah termasuk di paket (mis. lipat, plastik). */
  includes?: string[];
  /** Lama pengerjaan (mis. "2 hari", "express 6 jam"). */
  leadTime?: string | null;
};

/** Biaya tambahan yang disebut penyedia. `amount` null = nominal belum disebut. */
export type ExtraFee = { name: string; amount: number | null; condition?: string | null };

export type Service = {
  id: string;
  providerId: string;
  category: CategoryCode;
  title: string;
  description: string;
  areas: AreaCode[];
  routeFrom?: AreaCode;
  routeTo?: AreaCode;
  schedule: Slot[] | null;
  packages: Pkg[];
  pickup: boolean | null;
  terms: string | null;
  faq: { q: string; a: string }[];
  createdDaysAgo: number;
  /* ---- Isian knowledge base (opsional untuk data lama) ---- */
  /** Jemput/datang: area yang dilayani untuk jemput. */
  pickupAreas?: AreaCode[];
  minOrder?: string | null;
  /** `[]` = tidak ada biaya tambahan; `null`/undefined = belum disebut. */
  extraFees?: ExtraFee[] | null;
  notServed?: string[];
  paymentMethods?: string[];
  aliases?: string[];
  status?: "active" | "paused";
  /** ms epoch; dipakai agen untuk menandai data yang mungkin sudah berubah. */
  updatedAt?: number;
  /** Titik usaha penyedia di peta (dibulatkan ±100 m). Kosong untuk penyedia contoh: lokasi diperkirakan dari area. */
  loc?: LatLng | null;
};

const WD = [1, 2, 3, 4, 5];
const MS = [1, 2, 3, 4, 5, 6];
const ALL = [0, 1, 2, 3, 4, 5, 6];

export const PROVIDERS: Provider[] = [
  { id: "p-rina", name: "Bu Rina", verified: true, completed: 48, recommendYes: 45, recommendTotal: 47, replyMin: 6, joined: "Agu 2026" },
  { id: "p-asep", name: "Pak Asep", verified: true, completed: 31, recommendYes: 29, recommendTotal: 30, replyMin: 12, joined: "Agu 2026" },
  { id: "p-dimas", name: "Dimas Pratama", verified: true, completed: 64, recommendYes: 60, recommendTotal: 63, replyMin: 3, joined: "Jul 2026" },
  { id: "p-wulan", name: "Kak Wulan", verified: true, completed: 12, recommendYes: 12, recommendTotal: 12, replyMin: 9, joined: "Sep 2026" },
  { id: "p-yusuf", name: "Yusuf Servis", verified: true, completed: 22, recommendYes: 19, recommendTotal: 21, replyMin: 18, joined: "Agu 2026" },
  { id: "p-nia", name: "Nia Laundry", verified: true, completed: 9, recommendYes: 8, recommendTotal: 9, replyMin: 25, joined: "Okt 2026" },
  { id: "p-heru", name: "Pak Heru", verified: true, completed: 17, recommendYes: 15, recommendTotal: 16, replyMin: 40, joined: "Sep 2026" },
  { id: "p-salsa", name: "Salsa", verified: true, completed: 5, recommendYes: 5, recommendTotal: 5, replyMin: 7, joined: "Okt 2026" },
  { id: "p-bagas", name: "Bagas", verified: true, completed: 27, recommendYes: 25, recommendTotal: 26, replyMin: 5, joined: "Jul 2026" },
  { id: "p-ita", name: "Bu Ita Jahit", verified: true, completed: 38, recommendYes: 37, recommendTotal: 38, replyMin: 30, joined: "Agu 2026" },
  { id: "p-fajar", name: "Fajar Print", verified: true, completed: 51, recommendYes: 47, recommendTotal: 50, replyMin: 4, joined: "Jul 2026" },
  { id: "p-rani", name: "Rani", verified: false, completed: 0, recommendYes: 0, recommendTotal: 0, replyMin: null, joined: "Nov 2026" },
  { id: "p-oki", name: "Oki Teknik", verified: true, completed: 14, recommendYes: 12, recommendTotal: 13, replyMin: 22, joined: "Sep 2026" },
  { id: "p-maya", name: "Maya", verified: true, completed: 3, recommendYes: 3, recommendTotal: 3, replyMin: 11, joined: "Nov 2026" },
  { id: "p-anton", name: "Mas Anton", verified: true, completed: 19, recommendYes: 18, recommendTotal: 19, replyMin: 15, joined: "Agu 2026" },
];

export const SERVICES: Service[] = [
  {
    id: "s-rina-laundry", providerId: "p-rina", category: "laundry", title: "Laundry kiloan antar-jemput Cisitu",
    description: "Laundry kiloan rumahan, wangi, dilipat rapi. Antar-jemput gratis untuk area Cisitu dan Sekeloa minimal 3 kg.",
    areas: ["cisitu", "sekeloa"], schedule: week(MS, "08:00", "20:00"),
    packages: [{ name: "Cuci kering lipat", priceMin: 7000, unit: "kg" }, { name: "Cuci setrika", priceMin: 9000, unit: "kg" }, { name: "Bed cover", priceMin: 25000, unit: "item" }],
    pickup: true, terms: "Antar-jemput gratis min 3 kg", faq: [{ q: "Berapa lama selesai?", a: "Reguler 2 hari, express 1 hari +3rb/kg." }], createdDaysAgo: 80,
  },
  {
    id: "s-nia-laundry", providerId: "p-nia", category: "laundry", title: "Laundry express 6 jam Sekeloa",
    description: "Cuci setrika express, cocok buat yang butuh cepat. Bisa ambil sendiri atau diantar.",
    areas: ["sekeloa", "tubagus"], schedule: week(ALL, "07:00", "21:00"),
    packages: [{ name: "Express 6 jam", priceMin: 12000, unit: "kg" }, { name: "Reguler", priceMin: 8000, unit: "kg" }],
    pickup: true, terms: "Antar +5rb di luar Sekeloa", faq: [], createdDaysAgo: 40,
  },
  {
    id: "s-salsa-laundry", providerId: "p-salsa", category: "laundry", title: "Cuci sepatu & tas",
    description: "Cuci sepatu kanvas/kulit dan tas. Antar ke kos sekitar Dago.",
    areas: ["dago", "ganesha"], schedule: week([5, 6, 0], "10:00", "18:00"),
    packages: [{ name: "Sepatu kanvas", priceMin: 25000, unit: "pasang" }, { name: "Sepatu kulit", priceMin: 40000, unit: "pasang" }, { name: "Tas", priceMin: null, unit: "item", note: "tergantung ukuran" }],
    pickup: null, terms: null, faq: [], createdDaysAgo: 20,
  },
  {
    id: "s-maya-laundry", providerId: "p-maya", category: "laundry", title: "Setrika saja, Tubagus",
    description: "Terima setrika pakaian saja. Dikerjakan malam, siap pagi.",
    areas: ["tubagus", "sekeloa"], schedule: null,
    packages: [{ name: "Setrika", priceMin: 5000, unit: "kg" }],
    pickup: false, terms: "Min 2 kg", faq: [], createdDaysAgo: 6,
  },
  {
    id: "s-asep-angkut", providerId: "p-asep", category: "angkut", title: "Angkut pindahan mobil bak + 1 helper",
    description: "Mobil bak terbuka, cocok pindahan kos: lemari, kasur, kardus. Sudah termasuk 1 helper.",
    areas: ["sekeloa", "cisitu", "dago", "tubagus"], schedule: week(ALL, "07:00", "19:00"),
    packages: [{ name: "Dalam area sekitar", priceMin: 120000, unit: "trip" }, { name: "Ke Jatinangor", priceMin: 350000, unit: "trip" }],
    pickup: true, terms: "Tangga lebih dari 2 lantai +25rb", faq: [{ q: "Bisa bongkar pasang lemari?", a: "Bisa, +30rb." }], createdDaysAgo: 90,
  },
  {
    id: "s-anton-angkut", providerId: "p-anton", category: "angkut", title: "Angkut barang motor roda tiga",
    description: "Angkut barang ringan–sedang: kardus, rak, meja kecil. Lebih murah untuk barang sedikit.",
    areas: ["dago", "cigadung", "ganesha"], schedule: week(MS, "08:00", "17:00"),
    packages: [{ name: "Per trip dekat", priceMin: 70000, unit: "trip" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 55,
  },
  {
    id: "s-heru-angkut", providerId: "p-heru", category: "angkut", title: "Pickup box Jatinangor–Bandung",
    description: "Pickup box tertutup, aman dari hujan. Rute Jatinangor ↔ Bandung utara.",
    areas: ["jatinangor", "sekeloa", "dago"], routeFrom: "jatinangor", routeTo: "dago", schedule: week([5, 6, 0], "06:00", "18:00"),
    packages: [{ name: "Jatinangor ↔ Bandung", priceMin: 300000, priceMax: 400000, unit: "trip" }],
    pickup: true, terms: "DP 50%", faq: [], createdDaysAgo: 30,
  },
  {
    id: "s-dimas-jastip", providerId: "p-dimas", category: "jastip", title: "Jastip makanan Jatinangor – Ganesha",
    description: "Jastip makanan & titipan barang dari Jatinangor ke Ganesha, 3x seminggu. Slot terbatas.",
    areas: ["jatinangor", "ganesha", "dago"], routeFrom: "jatinangor", routeTo: "ganesha", schedule: week([1, 3, 5], "15:00", "19:00"),
    packages: [{ name: "Fee per titipan", priceMin: 5000, unit: "item" }, { name: "Barang besar", priceMin: 15000, unit: "item" }],
    pickup: true, terms: "Order paling lambat jam 13.00", faq: [{ q: "Bisa titip paket?", a: "Bisa, maks 5 kg." }], createdDaysAgo: 120,
  },
  {
    id: "s-bagas-jastip", providerId: "p-bagas", category: "jastip", title: "Antar barang & dokumen motor",
    description: "Antar barang kecil atau dokumen dalam kota. Bisa hari ini.",
    areas: ["ganesha", "dago", "cisitu", "sekeloa", "tubagus", "pelesiran"], schedule: week(ALL, "08:00", "22:00"),
    packages: [{ name: "Dalam area sekitar", priceMin: 10000, unit: "trip" }, { name: "Luar area", priceMin: 20000, unit: "trip" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 70,
  },
  {
    id: "s-dimas-tebeng", providerId: "p-dimas", category: "tebengan", title: "Tebengan mobil Jumat sore ke Jatinangor",
    description: "Berangkat Jumat 16.00 dari Dago, 3 kursi. Patungan bensin & tol.",
    areas: ["dago", "ganesha", "jatinangor"], routeFrom: "dago", routeTo: "jatinangor", schedule: week([5], "16:00", "17:00"),
    packages: [{ name: "Per orang", priceMin: 30000, unit: "orang" }],
    pickup: false, terms: "Kumpul di Dago", faq: [], createdDaysAgo: 15,
  },
  {
    id: "s-rani-tebeng", providerId: "p-rani", category: "tebengan", title: "Nebeng motor Sekeloa – Ganesha pagi",
    description: "Tiap pagi berangkat 07.15. Bawa helm sendiri ya.",
    areas: ["sekeloa", "ganesha"], routeFrom: "sekeloa", routeTo: "ganesha", schedule: week(WD, "07:00", "07:30"),
    packages: [{ name: "Sekali jalan", priceMin: null, unit: "trip", note: "seikhlasnya" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 2,
  },
  {
    id: "s-yusuf-servis", providerId: "p-yusuf", category: "servis", title: "Servis laptop: thermal paste & install ulang",
    description: "Laptop lemot/panas? Bersihkan kipas, ganti thermal paste, install ulang. Bisa datang ke kos.",
    areas: ["dago", "ganesha", "cisitu", "sekeloa"], schedule: week(MS, "10:00", "21:00"),
    packages: [{ name: "Ganti thermal paste", priceMin: 75000, unit: "unit" }, { name: "Install ulang + driver", priceMin: 100000, unit: "unit" }, { name: "Ganti SSD (jasa)", priceMin: 50000, unit: "unit" }],
    pickup: true, terms: "Garansi 7 hari", faq: [{ q: "Bisa ditunggu?", a: "Thermal paste bisa ditunggu ±1 jam." }], createdDaysAgo: 75,
  },
  {
    id: "s-oki-servis", providerId: "p-oki", category: "servis", title: "Servis HP: ganti LCD & baterai",
    description: "Ganti LCD, baterai, port charger. Sparepart tersedia untuk merek umum.",
    areas: ["tubagus", "sekeloa", "dago"], schedule: week(MS, "09:00", "20:00"),
    packages: [{ name: "Ganti baterai (jasa)", priceMin: 50000, unit: "unit" }, { name: "Ganti LCD (jasa)", priceMin: 100000, priceMax: 150000, unit: "unit" }],
    pickup: false, terms: "Harga sparepart terpisah", faq: [], createdDaysAgo: 45,
  },
  {
    id: "s-bagas-servis", providerId: "p-bagas", category: "servis", title: "Bersih kipas laptop panggilan",
    description: "Datang ke kos, bersihkan kipas & ganti pasta. Cepat.",
    areas: ["cisitu", "ganesha"], schedule: week([6, 0], "09:00", "17:00"),
    packages: [{ name: "Bersih kipas + pasta", priceMin: 60000, unit: "unit" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 12,
  },
  {
    id: "s-wulan-bersih", providerId: "p-wulan", category: "bersih", title: "Bersih-bersih kamar kos",
    description: "Sapu, pel, lap debu, rapikan kasur, buang sampah. Bawa alat sendiri.",
    areas: ["sekeloa", "cisitu", "tubagus"], schedule: week([6, 0], "08:00", "16:00"),
    packages: [{ name: "Kamar kos standar", priceMin: 50000, unit: "sesi" }, { name: "Deep clean + kamar mandi", priceMin: 90000, unit: "sesi" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 50,
  },
  {
    id: "s-heru-bersih", providerId: "p-heru", category: "bersih", title: "Cuci sofa & kasur",
    description: "Cuci sofa, kasur, karpet dengan mesin ekstraksi.",
    areas: ["dago", "cigadung", "tubagus"], schedule: null,
    packages: [{ name: "Kasur single", priceMin: 120000, unit: "item" }, { name: "Sofa per dudukan", priceMin: null, unit: "dudukan" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 25,
  },
  {
    id: "s-anton-tukang", providerId: "p-anton", category: "tukang", title: "Tukang panggilan: rak, gorden, lampu",
    description: "Pasang rak dinding, gorden, ganti lampu, perbaikan kecil di kamar/rumah.",
    areas: ["dago", "cigadung", "sekeloa"], schedule: week(MS, "08:00", "17:00"),
    packages: [{ name: "Per pekerjaan kecil", priceMin: 50000, unit: "pekerjaan" }, { name: "Harian", priceMin: 180000, unit: "hari" }],
    pickup: true, terms: "Bahan dari pemesan", faq: [], createdDaysAgo: 60,
  },
  {
    id: "s-oki-tukang", providerId: "p-oki", category: "tukang", title: "Perbaikan kipas angin & dispenser",
    description: "Kipas mati, dispenser bocor, rice cooker. Bisa diantar ke kos.",
    areas: ["tubagus", "sekeloa"], schedule: week(MS, "09:00", "20:00"),
    packages: [{ name: "Cek + perbaikan", priceMin: 35000, unit: "unit" }],
    pickup: null, terms: null, faq: [], createdDaysAgo: 8,
  },
  {
    id: "s-salsa-les", providerId: "p-salsa", category: "les", title: "Les matematika SD–SMP",
    description: "Les privat matematika di rumah murid, sabar & pakai latihan soal.",
    areas: ["dago", "cigadung", "ganesha"], schedule: week([1, 3, 5], "16:00", "20:00"),
    packages: [{ name: "Per sesi 90 menit", priceMin: 75000, unit: "sesi" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 18,
  },
  {
    id: "s-maya-les", providerId: "p-maya", category: "les", title: "Les bahasa Inggris percakapan",
    description: "Latihan ngobrol bahasa Inggris untuk umum, online atau tatap muka di kafe.",
    areas: ["tubagus", "dago", "sekeloa"], schedule: week([2, 4, 6], "18:00", "21:00"),
    packages: [{ name: "Per sesi 60 menit", priceMin: 60000, unit: "sesi" }],
    pickup: null, terms: null, faq: [], createdDaysAgo: 4,
  },
  {
    id: "s-fajar-print", providerId: "p-fajar", category: "print", title: "Print, fotokopi & jilid dekat Ganesha",
    description: "Print hitam putih & warna, jilid soft cover/spiral. Kirim file via chat, ambil 30 menit.",
    areas: ["ganesha", "pelesiran", "dago"], schedule: week(ALL, "07:00", "23:00"),
    packages: [{ name: "Print HVS hitam putih", priceMin: 500, unit: "lembar" }, { name: "Print warna", priceMin: 1500, unit: "lembar" }, { name: "Jilid spiral", priceMin: 8000, unit: "item" }],
    pickup: false, terms: null, faq: [], createdDaysAgo: 110,
  },
  {
    id: "s-bagas-print", providerId: "p-bagas", category: "print", title: "Print antar ke kos",
    description: "Kirim file, saya print dan antar ke kos sekitar Cisitu/Sekeloa.",
    areas: ["cisitu", "sekeloa"], schedule: week(ALL, "09:00", "21:00"),
    packages: [{ name: "Print + antar", priceMin: 1000, unit: "lembar", note: "+ongkir 5rb" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 10,
  },
  {
    id: "s-ita-jahit", providerId: "p-ita", category: "jahit", title: "Jahit & permak pakaian",
    description: "Potong celana, kecilkan baju, ganti resleting, jahit tas sobek.",
    areas: ["cigadung", "dago"], schedule: week(MS, "09:00", "17:00"),
    packages: [{ name: "Potong celana", priceMin: 15000, unit: "item" }, { name: "Ganti resleting", priceMin: 20000, unit: "item" }, { name: "Kecilkan baju", priceMin: 25000, unit: "item" }],
    pickup: false, terms: null, faq: [], createdDaysAgo: 100,
  },
  {
    id: "s-wulan-jahit", providerId: "p-wulan", category: "jahit", title: "Permak kilat jadi 1 hari",
    description: "Permak celana & baju, jadi besok. Bisa dijemput.",
    areas: ["sekeloa", "cisitu"], schedule: week(MS, "08:00", "18:00"),
    packages: [{ name: "Permak", priceMin: 20000, unit: "item" }],
    pickup: true, terms: null, faq: [], createdDaysAgo: 3,
  },
];

export type Need = {
  id: string;
  author: string;
  mine?: boolean;
  category: CategoryCode | null;
  text: string;
  areas: AreaCode[];
  routeFrom: AreaCode | null;
  routeTo: AreaCode | null;
  neededText: string | null;
  duration: string | null;
  budget: number | null;
  createdAt: number;
  offers: number;
  status: "open" | "answered" | "fulfilled" | "closed";
};

const H = 3600_000;
export const seedNeeds = (now: number): Need[] => [
  { id: "n-1", author: "Raka", category: "angkut", text: "Butuh bantu angkut kasur & 3 kardus dari kos lama ke kos baru", areas: ["sekeloa"], routeFrom: "sekeloa", routeTo: "tubagus", neededText: "Minggu pagi", duration: "±1 jam", budget: 80000, createdAt: now - 0.4 * H, offers: 1, status: "open" },
  { id: "n-2", author: "Dewi", category: "laundry", text: "Ada yang bisa cuci bed cover + selimut tebal, jemput di kos?", areas: ["cisitu"], routeFrom: null, routeTo: null, neededText: "Besok", duration: null, budget: null, createdAt: now - 1.5 * H, offers: 2, status: "open" },
  { id: "n-3", author: "Bu Lilis", category: "tukang", text: "Pasang gorden 2 jendela dan 1 rak dinding di rumah", areas: ["cigadung"], routeFrom: null, routeTo: null, neededText: "Sabtu siang", duration: "±2 jam", budget: 100000, createdAt: now - 3 * H, offers: 0, status: "open" },
  { id: "n-4", author: "Fikri", category: "servis", text: "Laptop panas banget & mati sendiri pas dipakai zoom", areas: ["dago"], routeFrom: null, routeTo: null, neededText: "Secepatnya", duration: null, budget: 100000, createdAt: now - 5 * H, offers: 3, status: "answered" },
  { id: "n-5", author: "Nadia", category: "jastip", text: "Titip beli seblak + es teh dari Jatinangor, dibawa Jumat sore", areas: ["ganesha"], routeFrom: "jatinangor", routeTo: "ganesha", neededText: "Jumat 17.00", duration: null, budget: 15000, createdAt: now - 7 * H, offers: 1, status: "open" },
  { id: "n-6", author: "Pak Darto", category: "bersih", text: "Bersih-bersih rumah kontrakan sebelum ditempati, 2 kamar", areas: ["tubagus"], routeFrom: null, routeTo: null, neededText: "Senin", duration: "setengah hari", budget: 200000, createdAt: now - 20 * H, offers: 2, status: "open" },
];

export const ME: Provider = { id: "me", name: "Kamu", verified: true, completed: 0, recommendYes: 0, recommendTotal: 0, replyMin: null, joined: "Nov 2026" };
/** Penyedia dari database (bukan seed) didaftarkan di sini supaya provider(id) mengenalnya. */
const REGISTRY = new Map<string, Provider>();
export function registerProviders(list: Provider[]) {
  for (const p of list) REGISTRY.set(p.id, p);
}
export const provider = (id: string): Provider => REGISTRY.get(id) ?? PROVIDERS.find((p) => p.id === id) ?? ME;
export const service = (id: string) => SERVICES.find((s) => s.id === id);
export const priceFrom = (s: Service) => {
  const p = s.packages.map((x) => x.priceMin).filter((x): x is number => x != null);
  return p.length ? Math.min(...p) : null;
};
export const priceUnit = (s: Service) => {
  const pf = priceFrom(s);
  return s.packages.find((x) => x.priceMin === pf)?.unit ?? null;
};
