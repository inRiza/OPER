# Oper

Lapisan layanan di atas WhatsApp untuk **penyedia jasa kecil di sekitar kampus** (jastip, tebengan, angkut pindahan, les, print) dan komunitas yang mengoordinasikannya. Pilot: komunitas sekitar ITB.

Penyedia dan peminta tetap memakai WhatsApp. Oper mengubah pesan yang di-share atau di-paste menjadi **permintaan terstruktur**, mengirimnya ke penyedia yang rute, area, dan jadwalnya cocok, lalu **melacaknya dari terbuka sampai selesai**. Penyedia mendapat antrian yang rapi dan rekap order otomatis, sehingga tidak perlu lagi menyalin chat ke catatan secara manual.

```
Pesan WA ──share/paste──▶ AI merapikan ──▶ Permintaan (status) ──routing──▶ Antrian penyedia ──▶ Tawaran ──▶ Diterima ──▶ Selesai
```

## Dokumen
- [PRD](docs/PRD.md): masalah, pengguna, fitur & prioritas, acceptance criteria, metrik
- [Flow](docs/FLOWS.md): alur penyedia, peminta, antrian, rekap, routing, status, skenario demo
- [Arsitektur](docs/ARCHITECTURE.md): stack, struktur repo, skema DB + RLS, desain agent, API, privasi
- [Roadmap](docs/ROADMAP.md): milestone sampai Final Day 16 Des, pembagian peran
- [TODO](docs/TODO.md): daftar kerja rinci, mencakup riset lapangan, uji awal, kode, proposal, dan video

## Stack
Next.js 15 (PWA + share target) · Supabase (Postgres FTS + pg_trgm, Auth, RLS, Realtime) · OpenAI tool calling dengan fallback rule-based · Vercel

## Status
Lihat tabel status fitur di [PRD §11](docs/PRD.md#11-ruang-lingkup-rilis--status). Label yang dipakai di seluruh dokumen dan demo:
**✅ Jalan** (sudah berfungsi) · **🧪 Simulasi** (data/alur tiruan) · **🗓 Rencana** (belum dibuat).

Tim Gedagedigedagedahack, GDGoC ITB STACK 2026, **Case 2: Stronger Communities and Everyday Services**.
