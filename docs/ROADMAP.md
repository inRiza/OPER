# Roadmap & pembagian kerja: Oper

Hari ini 29 Nov. Tanggal penting STACK 2026:

| Tanggal | Tahap | Yang harus ada |
|---|---|---|
| **30 Nov 23:59** | Pengiriman semifinal | Proposal PDF + video ≤ 2 menit + prototipe alur inti |
| 7 Des | Pengumuman Top 10 | (tidak ada) |
| 7–16 Des | Pengembangan produk | Fitur P1 + uji lapangan |
| **16 Des** | Final Day | Menyelesaikan prototipe di build session, kirim produk + deck, pitching |

Strategi: **dua pintu masuk berjalan end-to-end lebih dulu**, keduanya bertemu di chat yang sama:
1. Beranda → cari → Tanya AI → bandingkan → profil → chat → penawaran → selesai.
2. Posting Butuh → muncul di papan Sekitar penyedia → "Tawarkan bantuan" → chat → penawaran → selesai.

Setelah itu baru ditambah lapis demi lapis. Daftar kerja rinci ada di [TODO.md](TODO.md).

Kenapa urutan ini aman: jelajah + cari + chat **tidak bergantung pada AI**. Kalau Tanya AI belum sempurna saat rekam video, alur inti tetap bisa didemokan, dan AI ditandai 🧪.

## Milestone

### M0 — Fondasi (29 Nov)
- [ ] `create-next-app` (TS, Tailwind, App Router), shadcn init, pnpm, ESLint/Prettier
- [x] Monorepo npm workspaces `oper-fe` / `oper-be` / `oper-agent` + deploy Vercel
- [ ] Neon Postgres (Singapore, integrasi Vercel), `0001_init.sql` + `0002_rpc.sql` (BE-10)
- [ ] Auth email OTP (tanpa batasan domain) + SMTP Resend
- [ ] `lib/domain/*`: kategori, area (titik tengah + tetangga), jadwal ("buka sekarang"), status pekerjaan, tingkat kepercayaan. **Dikerjakan duluan** karena dipakai semua orang
- [ ] `lib/ai/schemas.ts` (kontrak antar-peran)
- [ ] Deploy Vercel + env (link publik)

### M1 — Prototipe alur inti (30 Nov) · P0
- [ ] **Beranda**: jasa di area saya, baris kategori, kartu jasa seragam
- [ ] **Cari**: `/api/search` (parse AI + fallback) → RPC → hasil + chip filter
- [ ] **Profil jasa**: paket & tarif, jadwal, area, badge, tombol Chat
- [ ] **Chat realtime**: daftar percakapan, kirim/terima pesan, belum dibaca
- [ ] **Kartu kebutuhan + kartu penawaran → terima → pekerjaan → selesai → konfirmasi**
- [ ] **Tanya AI**: panel, streaming, kutipan `[n]` yang menyorot kartu, guard angka
- [ ] **Bandingkan**: tray + tabel + ringkasan AI
- [ ] **Tawarkan jasa** dibantu AI (draf dari cerita bebas) + form manual
- [ ] **Papan Butuh**: posting kebutuhan (AI rapikan + form manual) → tab Sekitar → notifikasi ke penyedia cocok → "Tawarkan bantuan" → chat dengan kartu kebutuhan → label "Sudah dapat bantuan"
- [ ] **PWA**: installable (manifest, ikon, service worker shell), safe-area HP, layout desktop dua kolom; uji install Android + iPhone
- [ ] Label status fitur ✅/🧪/🗓 di UI
- [ ] Seed: 25 penyedia campuran (tanpa label status) dengan 40 jasa di 8 area; `phone_verified_at` akun demo diisi (🧪)
- [ ] Golden set: 20 pertanyaan Tanya AI + 20 deskripsi jasa + 40 kueri; `pnpm eval:*`
- [ ] Rekam demo untuk video

### M2 — Pengembangan & uji lapangan (1–15 Des) · P1
- [ ] Verifikasi nomor via OTP SMS + RLS berbasis `is_phone_verified`
- [ ] Linimasa penyedia di tab Sekitar: postingan penyedia, ikuti, notifikasi "buka slot"
- [ ] Papan Butuh lengkap: halaman publik `/b/[slug]`, kedaluwarsa, cocok balik saat jasa baru terbit, batas anti-spam
- [ ] Ulasan dua arah + ulasan singkat publik + portofolio penyedia
- [ ] Panel admin moderasi (`/admin`)
- [ ] Tanya AI: tombol aksi di jawaban, "Tanya tentang jasa ini" di profil, riwayat thread, kuota harian
- [ ] Chat: kirim foto, balasan cepat, blokir & lapor, peringatan pola transfer di muka, "Lanjut di WhatsApp"
- [ ] Web Push + email pengingat pesan belum dibaca
- [ ] Pencarian hybrid (pgvector) + saran kueri populer
- [ ] Moderasi + rate limit + panduan keamanan jasa tatap muka
- [ ] View metrik (`0003_metrics.sql`)
- [ ] **Uji lapangan 15 peminta + 6 penyedia (≥ 3 bukan mahasiswa)** dengan protokol di [TODO §B](TODO.md#b-uji-awal--uji-lapangan)

### M3 — Final Day (16 Des)
Tugas build session, diurutkan dari prioritas tertinggi:

| # | Tugas | Est. | Pemilik |
|---|---|---|---|
| 1 | Perbaikan dari temuan uji lapangan (3 isu teratas) | 2 j | semua |
| 2 | Dasbor penyedia (dilihat, chat masuk, Butuh cocok, selesai, waktu balas, perkiraan pendapatan) | 2 j | B + D |
| 3 | Tanya AI: perbaikan kualitas dari log `flagged` + golden set | 1,5 j | A |
| 4 | Bagikan profil jasa + OG image yang rapi untuk grup WA | 1,5 j | C |
| 5 | Laporan metrik uji lapangan di README + deck | 1,5 j | Business |
| 6 | README: versi awal vs akhir, perubahan Final Day, kontribusi anggota, keterbatasan, fitur simulasi | 1 j | semua |

*(Jika item M2 belum selesai sebelum 16 Des, item itu naik ke atas daftar ini.)*

### Setelah kompetisi
Ruang komunitas (kos/RW) · peta area · rekap order untuk penyedia volume tinggi · intake dari WhatsApp · verifikasi identitas opsional yang patuh UU PDP · multi-kota.

## Pembagian kerja

Pembagian per **area kepemilikan** supaya minim konflik file. Setiap anggota commit atas namanya sendiri.

| Peran | Anggota | Area / folder | Deliverable M1 |
|-------|---------|---------------|----------------|
| **A — AI** | *(isi)* | `oper-agent/**`, `oper-fe/src/app/api/{agent,assistant,need-card,services/draft}`, `tests/fixtures`, `scripts/eval-*` | `parseQuery` + fallback, Tanya AI (tools + guard), `draftService`, `needCard`, `compareSummary`, golden set |
| **B — Data & backend** | *(isi)* | `oper-be/**` (domain, seed, search, nanti `db.ts`/`authz.ts`/migrasi), `oper-fe/src/app/api/**` selain AI | Migrasi, RLS, RPC `search_services`/`compare_services`/`get_or_create_conversation`/`need_board`/`match_need`, trigger quote→job & Butuh, seed |
| **C — UI temukan** | *(isi)* | `app/(app)/page.tsx`, `search`, `compare`, `s/[id]`, `components/assistant/**`, `service-card`, `filter-chips`, `compare-*` | Beranda, hasil + chip, panel Tanya AI dengan kutipan, bandingkan, profil jasa |
| **D — UI chat, Butuh & penyedia** | *(isi)* | `app/(app)/chat/**`, `feed/**`, `need/**`, `me/**`, `components/chat/**`, `need-card`, `service-draft-editor` | Chat realtime, kartu kebutuhan/penawaran, status pekerjaan, papan Sekitar + posting Butuh + "Tawarkan bantuan", tawarkan & kelola jasa |
| **Business / riset** *(dibagi)* | *(isi)* | `docs/**`, data riset | Hitungan chat, wawancara, survei, proposal, video |

Anggota tim: M. Rizain Firdaus · Hasri Fayadh M. · Adhimas A. Bimo · Muh. Rusmin N.

Kontrak antar-peran ditetapkan **pertama kali** (jam pertama M0) di `oper-be/src/domain.ts`, `oper-be/src/search.ts` (tipe `Filters`/`Result`), dan tipe di `oper-agent/src/parse.ts`. Sampai API B jadi, C dan D memakai mock dari seed yang sama.

## Definition of Done (per fitur)
- Berjalan di mobile (375px) dan desktop
- RLS diuji untuk kasus "bukan peserta chat", "bukan pemilik", "nomor belum terverifikasi", "akun baru melewati batas"
- Tidak ada teks, field, atau filter berbasis status mahasiswa/institusi
- Ada state loading, kosong, dan error
- Jalan dengan `AGENT_DISABLED=1` (fitur AI menampilkan pesan, fitur lain normal)
- Event analitik terpasang
- Status di [PRD §11](PRD.md#11-ruang-lingkup-rilis--status) diperbarui

## Checklist hari demo
- [ ] Kuota OpenAI cukup + `AGENT_DISABLED` siap sebagai saklar darurat
- [ ] 2 akun demo login: peminta (HP, area Sekeloa) dan penyedia terverifikasi (laptop)
- [ ] Pertanyaan Tanya AI untuk demo sudah diuji dengan seed hari itu (jawaban dan kutipan masuk akal)
- [ ] Data seed segar (jadwal "buka sekarang" sesuai jam demo)
- [ ] Video cadangan demo
