# Roadmap & pembagian kerja: Oper

Hari ini 29 Nov. Tanggal penting STACK 2026:

| Tanggal | Tahap | Yang harus ada |
|---|---|---|
| **30 Nov 23:59** | Pengiriman semifinal | Proposal PDF + video ≤ 2 menit + prototipe alur inti |
| 7 Des | Pengumuman Top 10 | (tidak ada) |
| 7–16 Des | Pengembangan produk | Fitur P1 + uji lapangan |
| **16 Des** | Final Day | Menyelesaikan prototipe di build session, kirim produk + deck, pitching |

Strategi: **satu alur layanan berjalan end-to-end lebih dulu** (permintaan → routing → antrian → tawaran → selesai), baru ditambah lapis demi lapis tanpa bongkar ulang. Daftar kerja rinci per item ada di [TODO.md](TODO.md).

## Milestone

### M0 — Fondasi (29 Nov)
- [ ] `create-next-app` (TS, Tailwind, App Router), shadcn init, pnpm, ESLint/Prettier
- [ ] Proyek Supabase (Singapore), jalankan `0001_init.sql` + `0002_rpc.sql`, generate types
- [ ] Auth OTP email (tanpa batasan domain) + kolom `phone_verified_at`; SMTP Resend
- [ ] `lib/domain/trust.ts` (tingkat akun → batas & hak)
- [ ] Deploy Vercel + env (link publik)
- [ ] `lib/domain/*` (kategori, area + adjacency, kondisi, transisi status), dikerjakan duluan karena dipakai semua orang
- [ ] `lib/privacy/redact.ts` + unit test

### M1 — Prototipe alur inti (30 Nov) · P0
- [ ] **Intake**: `/new` paste → `/api/ingest` (redaksi → agent → fallback) → review → terbit
- [ ] **Permintaan**: terbit → `route_request` → `request_routes` + notifikasi realtime
- [ ] **Antrian penyedia** + **papan permintaan**: daftar, kirim tawaran, tolak
- [ ] **Status permintaan**: tawaran masuk → terima → kontak terbuka (wa.me) → mulai → selesai
- [ ] Profil publik penyedia dengan badge (🧪 status nomor terverifikasi dari seed)
- [ ] **Pencarian** + chip filter + "Jadikan permintaan"
- [ ] Label status fitur ✅/🧪/🗓 di UI
- [ ] Seed: 15 penyedia (jastip, laundry, angkut, servis, les, tanpa label status), 40 penawaran, 30 permintaan dengan berbagai status, 2 ruang komunitas
- [ ] Golden set 20 pesan + `pnpm eval`
- [ ] Rekam demo alur inti untuk video

### M2 — Pengembangan & uji lapangan (1–15 Des) · P1
- [ ] Verifikasi nomor HP via OTP SMS (`/verify-phone`) + RLS berbasis `is_phone_verified`
- [ ] Ruang komunitas: buat, gabung via link, akui penyedia, rekap harian untuk grup WA
- [ ] Konfirmasi selesai + "akan merekomendasikan" + agregat di profil
- [ ] Rekap order dari chat (`/recap`) + ekspor CSV
- [ ] Kuota layanan + auto-jeda saat penuh
- [ ] Eskalasi permintaan tanpa tawaran (cron 15 menit)
- [ ] Share target Android + "Tempel dari clipboard" iOS
- [ ] Halaman publik `/r/[slug]` + "Salin untuk grup WA"
- [ ] Chip pertanyaan field wajib
- [ ] Web Push
- [ ] Lapor + moderasi kata kunci + rate limit + panduan keamanan layanan tatap muka
- [ ] View metrik (`0003_metrics.sql`)
- [ ] Golden set 40 pesan (termasuk 5 batch order)
- [ ] **Uji lapangan 15 peminta + 6 penyedia (≥ 3 bukan mahasiswa) + 1 koordinator** dengan protokol di [TODO §B](TODO.md#b-uji-awal--uji-lapangan)

### M3 — Final Day (16 Des)
Tugas build session, diurutkan dari prioritas tertinggi:

| # | Tugas | Est. | Pemilik |
|---|---|---|---|
| 1 | Dasbor komunitas (`/c/[slug]/stats`, `community_stats`) | 3 j | B + D |
| 2 | Perbaikan dari temuan uji lapangan (3 isu teratas) | 2 j | semua |
| 3 | Rekap order: penanganan revisi berantai + edit inline | 2 j | A + C |
| 4 | Bandingkan tawaran berdampingan | 1,5 j | D |
| 5 | Laporan metrik uji lapangan di README + deck | 1,5 j | Business |
| 6 | README: versi awal vs akhir, perubahan Final Day, kontribusi anggota, keterbatasan, fitur simulasi | 1 j | semua |

*(Jika item M2 belum selesai sebelum 16 Des, item itu naik ke atas daftar ini.)*

### Setelah kompetisi
Bot WA/Telegram · routing semantik · verifikasi identitas opsional yang patuh UU PDP · multi-kota · program "Oper sebelum pulang" bersama komunitas (Jun–Agu).

## Pembagian kerja

Pembagian per **area kepemilikan** supaya minim konflik file. Setiap anggota commit atas namanya sendiri.

*(Usulan awal: Adhimas A. Bimo dan Muh. Rusmin N. sebelumnya pernah memegang peran UI/UX dan manajer proyek di proyek mata kuliah. Ini bisa jadi pertimbangan, tapi silakan putuskan bersama.)*

| Peran | Anggota | Area / folder | Deliverable M1 |
|-------|---------|---------------|----------------|
| **A — Agent & AI** | *(isi)* | `lib/agent/**`, `lib/privacy/**`, `tests/fixtures`, `scripts/eval-extract.ts` | `extract` (offer/request/order_batch), fallback, redaksi, golden set 20 |
| **B — Data & backend** | *(isi)* | `supabase/**`, `app/api/**`, `lib/supabase` | Migrasi, RLS, `route_request`, trigger status, route handler, seed |
| **C — UI intake & peminta** | *(isi)* | `app/(app)/new`, `requests`, `share-target`, `manifest.ts`, `components/draft-*`, `request-card` | Paste → review → terbit; halaman status permintaan + terima tawaran |
| **D — UI penyedia** | *(isi)* | `app/(app)/queue`, `me`, `explore`, `recap`, `components/queue-*`, `offer-*` | Antrian, kirim tawaran, mulai/selesai, layanan saya |
| **Business / riset** *(dibagi)* | *(isi)* | `docs/**`, data riset | Hitungan chat, wawancara, survei, proposal, video |

Anggota tim: M. Rizain Firdaus · Hasri Fayadh M. · Adhimas A. Bimo · Muh. Rusmin N.

Kontrak antar-peran ditetapkan **pertama kali** (jam pertama M0) di `lib/agent/schemas.ts` dan `lib/supabase/types.ts`. Sampai API B jadi, C dan D memakai mock dari fixtures yang sama.

## Definition of Done (per fitur)
- Berjalan di mobile (375px) dan desktop
- RLS diuji untuk kasus "bukan pemilik", "nomor belum terverifikasi", "akun baru melewati batas", dan "bukan koordinator"
- Tidak ada teks, field, atau filter berbasis status mahasiswa/institusi
- Ada state loading, kosong, dan error
- Fallback jalan dengan `AGENT_DISABLED=1` (untuk fitur ber-agent)
- Event analitik terpasang
- Status di [PRD §11](PRD.md#11-ruang-lingkup-rilis--status) diperbarui

## Checklist hari demo
- [ ] Kuota OpenAI cukup + `AGENT_DISABLED` siap sebagai saklar darurat
- [ ] 3 akun demo login: peminta (HP), penyedia dengan nomor terverifikasi (laptop), koordinator komunitas
- [ ] PWA terinstal di HP, share target diuji pagi itu
- [ ] Data seed segar (`created_at`/`needed_at` relatif ke hari demo)
- [ ] Video cadangan demo
