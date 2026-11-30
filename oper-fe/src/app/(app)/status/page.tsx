import { StatusTag } from "@/components/ui";

const ROWS: [string, string, "live" | "sim" | "plan"][] = [
  ["Jelajah sekitar", "Beranda per area + area sebelah, kategori, buka sekarang", "live"],
  ["Agen Cari (chat)", "Kebutuhan bebas → filter AI/aturan → hasil terdekat → rekomendasi berkutipan", "live"],
  ["Peta hasil terdekat", "Pin bernomor = kutipan [n]; lokasi penyedia masih titik perkiraan per area", "sim"],
  ["Tanya AI berkutipan", "Streaming, kutipan [n] menyorot kartu, guard angka tarif", "live"],
  ["Pesan sekarang + pelacakan", "Penjual menerima otomatis ±3,5 dtk; perjalanan di peta dijalankan sistem, dipercepat", "sim"],
  ["Simpan sebagai preferensi", "Disimpan di perangkat; Agen Cari mengutamakan & menandainya", "live"],
  ["Bantuan agen di pesanan", "Tanya-jawab berkutipan dari data jasa yang dipesan", "live"],
  ["Profil jasa", "Paket, jadwal, area, syarat, FAQ, badge kepercayaan, bagikan", "live"],
  ["Chat + kartu kebutuhan/penawaran", "Disimpan di perangkat; balasan penyedia disimulasikan", "sim"],
  ["Status pekerjaan + konfirmasi", "Disepakati → dikerjakan → selesai → konfirmasi", "sim"],
  ["Papan Butuh + Tawarkan bantuan", "Kartu rapi oleh AI; penawaran penyedia disimulasikan", "sim"],
  ["Tawarkan jasa dibantu AI", "Draf dari cerita bebas, kontak disamarkan; tersimpan di perangkat", "sim"],
  ["Data penyedia & nomor terverifikasi", "Dari data seed", "sim"],
  ["Pilih model AI", "GPT-4.1 mini/nano, GPT-4o mini, GPT-4.1, atau mesin aturan", "live"],
  ["Database (Neon) + chat realtime dua perangkat", "Tiket BE-10, BE-11", "plan"],
  ["Login email OTP + verifikasi nomor SMS", "Tiket BE-16, BE-17", "plan"],
  ["Linimasa penyedia, ulasan, portofolio, dasbor, admin", "Tiket FE-21..25, BE-18", "plan"],
  ["Web Push + offline", "Tiket FE-26", "plan"],
];

export default function Status() {
  return (
    <div className="page page-narrow page-head">
      <h1 className="h1">Status fitur</h1>
      <p>Supaya jelas mana yang sudah berfungsi, mana yang memakai data/alur tiruan, dan mana yang masih rencana.</p>
      <div className="card mt-6 overflow-hidden">
        {ROWS.map(([t, d, s]) => (
          <div key={t} className="row-link !items-start">
            <div className="flex-1 min-w-0">
              <b className="row-title">{t}</b>
              <span className="row-sub">{d}</span>
            </div>
            <StatusTag s={s} />
          </div>
        ))}
      </div>
    </div>
  );
}
