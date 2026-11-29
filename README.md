# Oper

Lapisan layanan di atas WhatsApp untuk **penyedia jasa kecil dan komunitas di lingkungan sekitar kampus**: jastip, tebengan, angkut pindahan, laundry, bersih-bersih, servis kecil, les, dan print. Pilot: lingkungan sekitar ITB Ganesha dan Jatinangor.

Penyedia dan peminta tetap memakai WhatsApp. Oper mengubah pesan yang di-share atau di-paste menjadi **permintaan terstruktur**, mengirimnya ke penyedia yang area, rute, dan jadwalnya cocok, lalu **melacaknya dari terbuka sampai selesai**. Penyedia mendapat antrian yang rapi dan rekap order otomatis. Pengelola kos, pengurus RW, dan komunitas bisa membuat ruang komunitas untuk lingkungannya.

```
Pesan WA ──share/paste──▶ AI merapikan ──▶ Permintaan (status) ──routing──▶ Antrian penyedia ──▶ Tawaran ──▶ Diterima ──▶ Selesai ──▶ Konfirmasi
```

**Terbuka untuk semua orang.** Mahasiswa, warga, dan usaha kecil memakai alur dan aturan yang sama. Oper tidak membedakan status. Kepercayaan dibangun dari nomor terverifikasi, rekam jejak layanan selesai, dan pengakuan komunitas.

## Dokumen
- [PRD](docs/PRD.md): masalah, pengguna, fitur & prioritas, acceptance criteria, metrik, privasi
- [Flow](docs/FLOWS.md): alur penyedia, peminta, antrian, rekap, komunitas, routing, status, skenario demo
- [Arsitektur](docs/ARCHITECTURE.md): stack, struktur repo, skema DB + RLS, desain agent, API, keamanan
- [Roadmap](docs/ROADMAP.md): milestone sampai Final Day 16 Des, pembagian peran
- [TODO](docs/TODO.md): daftar kerja rinci, mencakup riset lapangan, uji, kode, proposal, dan video

## Stack
Next.js 15 (PWA + share target) · Supabase (Postgres FTS + pg_trgm, Auth email + OTP SMS, RLS, Realtime) · OpenAI tool calling dengan fallback rule-based · Vercel

## Status
Lihat tabel status fitur di [PRD §11](docs/PRD.md#11-ruang-lingkup-rilis--status). Label yang dipakai di seluruh dokumen dan demo:
**✅ Jalan** (sudah berfungsi) · **🧪 Simulasi** (data/alur tiruan) · **🗓 Rencana** (belum dibuat).

## Sumber pihak ketiga & bantuan AI
Dicatat di bagian referensi dan deklarasi proposal. Dokumen rencana proyek mata kuliah sebelumnya (ZonaUang, 2025) dari sebagian anggota hanya dipakai sebagai bahan bacaan latar. Oper dibuat baru untuk STACK 2026.

Tim Gedagedigedagedahack, GDGoC ITB STACK 2026, **Case 2: Stronger Communities and Everyday Services**.
