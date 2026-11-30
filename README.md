# Oper

Cari jasa dan layanan sehari-hari **di sekitarmu**, bandingkan dengan bantuan AI, lalu ngobrol langsung dengan penyedianya. Contohnya jastip, tebengan, angkut pindahan, laundry, bersih-bersih, servis, tukang, les, dan print. Pilot: lingkungan sekitar ITB Ganesha dan Jatinangor.

```
Cari:    Beranda (jasa di area saya) ──▶ Cari bahasa bebas ──▶ [Tanya AI, opsional] ──▶ Bandingkan ──▶ Chat
Posting: Posting kebutuhan + fee ──▶ Papan "Sekitar" penyedia ──▶ "Tawarkan bantuan" ──────────────────▶ Chat
Chat ──▶ Penawaran ──▶ Selesai ──▶ Ulasan
```

- **Hasil pencarian selalu langsung muncul.** Asisten AI hanya dipanggil saat kamu butuh bantuan memilih, dan setiap jawabannya mengutip kartu jasa yang jadi sumbernya.
- **Chat in-app** dengan kartu kebutuhan dan kartu penawaran, jadi kesepakatan tercatat sampai pekerjaan selesai.
- **Terbuka untuk semua orang.** Mahasiswa, warga, dan usaha kecil memakai alur dan aturan yang sama. Kepercayaan dibangun dari nomor terverifikasi dan rekam jejak pekerjaan selesai.

## Dokumen
- [PRD](docs/PRD.md): masalah, pengguna, fitur & prioritas, acceptance criteria, metrik, privasi
- [Flow](docs/FLOWS.md): alur cari, Tanya AI, chat & kesepakatan, tawarkan jasa, Butuh, linimasa, status, skenario demo
- [Arsitektur](docs/ARCHITECTURE.md): stack, struktur repo, skema DB + RLS, desain AI, API, keamanan
- [Roadmap](docs/ROADMAP.md): milestone sampai Final Day 16 Des, pembagian peran
- [TODO](docs/TODO.md): daftar kerja rinci, mencakup riset lapangan, uji, kode, proposal, dan video
- [TICKET](docs/TICKET.md): tiket kerja per folder (`oper-fe`, `oper-be`, `oper-agent`) dengan status dan kriteria selesai
- [Screenshot](docs/SCREENSHOTS.md): tangkapan layar web dan mobile, plus komposit Exhibit untuk proposal

## Struktur & menjalankan

```
oper-fe/     Next.js (UI, PWA, route handler /api/*)      → di-deploy ke Vercel
oper-be/     domain, data seed, pencarian (nanti Neon)
oper-agent/  parse kueri, Tanya AI, kartu kebutuhan, draf jasa, guard, fallback
```

```bash
npm install
cp oper-fe/.env.example oper-fe/.env.local   # isi OPENAI_API_KEY (opsional)
npm run dev                                   # http://localhost:3000
```

Tanpa `OPENAI_API_KEY` (atau pilih "Mesin aturan" di app), semua fitur AI memakai fallback. Daftar tiket kerja ada di [docs/TICKET.md](docs/TICKET.md).

## Platform
**PWA**: satu aplikasi web. Di desktop dibuka di browser seperti web biasa; di HP bisa di-install ke home screen dan terasa seperti app native (fullscreen, ikon, notifikasi push).

## Stack
Next.js 16 (PWA) · Tailwind v4 · motion · OpenAI (streaming, pilihan model di app, fallback tanpa AI) · Neon Postgres (rencana, lihat TICKET) · Vercel

## Status
Lihat tabel status fitur di [PRD §11](docs/PRD.md#11-ruang-lingkup-rilis--status). Label yang dipakai di seluruh dokumen dan demo:
**✅ Jalan** (sudah berfungsi) · **🧪 Simulasi** (data/alur tiruan) · **🗓 Rencana** (belum dibuat).

## Sumber pihak ketiga, inspirasi & bantuan AI
Dicatat di bagian referensi dan deklarasi proposal. Konsep Oper v3 terinspirasi dari ZonaUang (2025), dokumen rencana proyek mata kuliah sebagian anggota. Pola "hasil pencarian + panel AI berkutipan" terinspirasi dari alphaXiv. Desain, dokumen, dan kode Oper dibuat baru untuk STACK 2026.

Tim Gedagedigedagedahack, GDGoC ITB STACK 2026, **Case 2: Stronger Communities and Everyday Services**.
