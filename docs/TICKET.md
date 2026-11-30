# Ticket: Oper

Daftar tiket kerja per folder. Satu tiket = satu PR kecil yang bisa di-review. Detail produk ada di [PRD](PRD.md), detail teknis di [ARCHITECTURE](ARCHITECTURE.md), jadwal di [ROADMAP](ROADMAP.md), dan riset/proposal/video di [TODO](TODO.md).

## Cara pakai

- **ID**: `FE-xx` (oper-fe), `BE-xx` (oper-be), `AG-xx` (oper-agent), `OPS-xx` (deploy & infra).
- **Status**: ✅ Jalan · 🧪 Simulasi (jalan dengan data/alur tiruan) · 🚧 Dikerjakan · 🗓 Rencana.
- **Prio**: P0 = prototipe 30 Nov · P1 = uji lapangan & Final Day 16 Des · P2 = setelah kompetisi.
- Ambil tiket: isi kolom **PIC**, ubah status ke 🚧, buat branch `tiket/<ID>-<ringkas>`, commit atas nama sendiri.
- Tiket selesai bila semua kriteria terpenuhi dan [Definition of Done](ROADMAP.md#definition-of-done-per-fitur) lolos.

## Struktur repo

```
OPER/
├─ oper-fe/      Next.js 16 + Tailwind v4 + motion: semua layar, PWA, route handler /api/* (adaptor tipis)
├─ oper-be/      domain (kategori, area, jadwal), data seed, pencarian; nanti migrasi & query Neon Postgres
├─ oper-agent/   parse kueri, Tanya AI (stream + kutipan + guard), kartu kebutuhan, draf jasa, fallback, redaksi
└─ docs/
```

Satu repo, satu deploy (Vercel, root `oper-fe`). `oper-be` dan `oper-agent` adalah workspace npm yang diimpor `oper-fe` (`@oper/be/*`, `@oper/agent/*`). Batas folder = batas kepemilikan, jadi nanti bisa dipisah jadi layanan sendiri tanpa ubah kontrak.

## Ringkasan status

| Area | Jalan/Simulasi | Rencana |
|---|---|---|
| Jelajah, cari, chip filter | FE-01..04, BE-01..03 | BE-10 (Neon + SQL), BE-15 (hybrid) |
| Tanya AI + bandingkan | FE-05..06, AG-01..05 | AG-10 (riwayat thread), AG-11 (kuota) |
| Chat + kartu + pekerjaan | FE-07..08 (🧪 satu perangkat) | BE-11 (realtime), BE-12 (otorisasi) |
| Papan Butuh | FE-09..10, AG-03 | BE-13 (match_need + notifikasi) |
| Tawarkan jasa | FE-11, AG-04 | BE-14 (terbit ke DB) |
| Akun & kepercayaan | FE-12 (🧪 ganti peran) | BE-16 (auth), BE-17 (OTP SMS) |

---

## P0 · Prototipe (30 Nov)

### oper-fe

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| FE-01 | App shell: bottom nav 5 tab (mobile), sidebar (desktop ≥ 1024px), top bar blur, FAB "+", toast, tema terang/gelap | Nav aktif ditandai; badge chat belum dibaca; safe-area HP; target sentuh ≥ 44px | ✅ | |
| FE-02 | Intro sekali per sesi + logo animasi + takeover | Tidak berkedip untuk pengunjung yang kembali; `prefers-reduced-motion` mematikan animasi | ✅ | |
| FE-03 | Beranda: area saya, search bar, kategori + jumlah, "Buka sekarang", "Baru di sekitarmu", "Sering dipakai tetangga" | Area tetangga berlabel "area sebelah"; tarif kosong = chip putus-putus "Tidak disebut" | ✅ | |
| FE-04 | Agen Cari `/search`: chat kebutuhan bebas → langkah agen → peta (radar memindai, pin bernomor jatuh, jalur jalan OSRM) → rekomendasi berkutipan `[n]` = nomor pin; pesan lanjutan menyaring hasil sebelumnya | Peta baru tampil saat memindai; `[n]`/pin/kartu saling menyorot; 0 hasil → CTA posting kebutuhan; AI mati → jawaban aturan | ✅ | Lokasi penyedia 🧪 titik perkiraan |
| FE-04b | Agen menanyakan ke penyedia: usulan pertanyaan + pilih maks 3 → chat dibuat → status balasan → rangkuman + saran → "Ambil [n]" → konfirmasi → job Disepakati, penyedia lain diberi tahu | Tidak ada pengiriman/penerimaan tanpa tombol dari pengguna; percakapan muncul di tab Chat | ✅ | Balasan penyedia 🧪 disimulasikan |
| FE-14 | Pemilih model AI di top bar (GPT-4.1 mini/nano, GPT-4o mini, GPT-4.1, mesin aturan); server memvalidasi daftar model | Pilihan tersimpan di perangkat dan dipakai semua fitur AI | ✅ | |
| FE-05 | Panel Tanya AI: panel samping (desktop) / bottom sheet (mobile), streaming, kutipan `[n]` menyorot kartu, saran "Mau dibantu bandingkan?" | Klik `[n]` menyorot + scroll ke kartu; `aria-live="polite"`; pesan jelas saat AI mati | ✅ | |
| FE-06 | Bandingkan: tray 2–4 jasa, tabel kolom label lengket, nilai terbaik disorot, ringkasan berkutipan | Swipe horizontal di HP; "Tidak disebut" terlihat jelas | ✅ | |
| FE-07 | Profil jasa `/s/[id]`: paket & tarif, jadwal mingguan, area, syarat, FAQ, kartu penyedia + badge, Chat, Bagikan | Bagikan memakai Web Share API, fallback salin link | ✅ | |
| FE-08 | Chat `/chat` + `/chat/[id]`: daftar, gelembung, kartu kebutuhan ("Rapikan jadi kartu"), kartu penawaran Terima/Tolak, status pekerjaan agreed → in_progress → done, konfirmasi selesai | Alur AC5 berjalan end-to-end dengan timestamp; balasan penyedia disimulasikan | 🧪 | |
| FE-09 | Tab Sekitar `/feed`: kartu Butuh ala timeline, filter kategori + "yang bisa saya kerjakan", "Tawarkan bantuan" → chat dengan kartu tersemat, "N penyedia menawarkan", label "Sudah dapat bantuan" | Kartu tanpa kontak; penawar tidak terlihat publik | 🧪 | |
| FE-10 | Posting Butuh `/need/new`: tulis bebas → kartu rapi (AI/fallback) → edit → terbit | Contoh AC10 menghasilkan kategori, rute, waktu, budget, durasi "Tidak disebut" | ✅ | |
| FE-11 | Tawarkan jasa `/me/services/new`: cerita bebas → draf → jawab/lewati pertanyaan → terbit → langsung muncul di pencarian | Kontak di teks disamarkan dan tidak muncul di profil (AC8) | 🧪 | |
| FE-12 | Saya `/me`: ganti peran demo (peminta ↔ penyedia), area saya, tema, jasa saya, halaman status fitur `/status` | Tidak ada field/label status mahasiswa/institusi (AC9) | 🧪 | |
| FE-13 | PWA dasar: manifest, ikon, theme color, viewport-fit | Installable di Android Chrome | ✅ | |

### oper-be

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| BE-01 | `domain.ts`: kategori, area + tetangga, jadwal "buka sekarang", format Rupiah, moderasi kamus | Dipakai FE dan agent dari satu sumber | ✅ | |
| BE-02 | `seed.ts`: 15 penyedia campuran tanpa label status, 24 jasa di 8 area, 6 Butuh; sebagian field sengaja kosong | `phone_verified` demo ditandai 🧪 | 🧪 | |
| BE-03 | `search.ts`: filter kategori/area+tetangga/tarif maks/antar-jemput/buka sekarang + skor teks & trigram; tarif null di akhir | AC1: tarif > 8.000 tidak muncul, tarif kosong di akhir | ✅ | |

### oper-agent

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| AG-01 | `parse.ts` fallback: kueri → filter (slang harga "8rb", "gocap"), kategori & area dari kamus, deteksi pertanyaan | Jalan tanpa API key | ✅ | |
| AG-02 | `parseQuery` AI (JSON, timeout 3 dtk) + cache, digabung dengan fallback | Gagal/timeout → fallback, `mode` dikirim ke UI | ✅ | |
| AG-03 | `needCard`: teks bebas → kartu kebutuhan (AI + fallback), angka dicek silang ke teks sumber | Angka yang tidak ada di teks → null | ✅ | |
| AG-04 | `draftService`: cerita bebas → draf jasa + pertanyaan field kosong; redaksi kontak sebelum ke LLM | `08xx`, `+62`, IG, LINE → `[KONTAK_n]` | ✅ | |
| AG-05 | Tanya AI: stream, sumber bernomor dari data publik saja, prompt anti-injeksi, **guard** angka Rp per kalimat, mesin aturan bila AI mati | AC3 pada golden set; AC6 dengan `AGENT_DISABLED=1` | ✅ | |
| AG-06 | Ringkasan bandingkan berkutipan | Tiap klaim punya `[n]` | ✅ | |

### OPS

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| OPS-01 | Workspace npm (`oper-fe`, `oper-be`, `oper-agent`), `transpilePackages` | `npm run build` di root lolos | ✅ | |
| OPS-02 | Deploy Vercel (root `oper-fe`), env `OPENAI_API_KEY`, `OPENAI_MODEL`, `AGENT_DISABLED` | Link publik bisa dibuka di HP | ✅ | |
| OPS-03 | Secret hanya di env Vercel / `.env.local` (tidak di-commit) | `git ls-files` tidak memuat `.env*` selain `.env.example` | ✅ | |

---

## P1 · Uji lapangan & Final Day (1–16 Des)

### oper-be

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| BE-10 | **Neon Postgres** (integrasi Vercel, `DATABASE_URL`, driver `@neondatabase/serverless`): `0001_init.sql` (skema ARCHITECTURE §4, tanpa `auth.users`) + fungsi SQL `search_services`, `need_board`, `match_need` + seed SQL dari `seed.ts`; route handler di `oper-fe/api` memanggil `oper-be` | `search.ts` diganti query Neon tanpa ubah kontrak `Result` | 🗓 | |
| BE-11 | Chat dua perangkat: tabel `messages` di Neon + polling 1,5 dtk (pola Wasit) atau SSE; `notifications` + badge belum dibaca | AC4: pesan tampil di perangkat lawan < 2 dtk | 🗓 | |
| BE-12 | Otorisasi di server (`oper-be/authz.ts`) + Postgres RLS dengan `app.user_id` per transaksi: peserta chat, pemilik, nomor terverifikasi untuk terbit jasa & kirim penawaran, akun baru maks 3 Butuh | Uji 4 kasus di Definition of Done; AC7 | 🗓 | |
| BE-13 | Trigger: quote accepted → job + quote lain `superseded`; job → transisi sah + timestamp; feedback → agregat penyedia; Butuh `answered` + kabar ke penawar lain | Semua transisi tercatat | 🗓 | |
| BE-14 | `match_need` → notifikasi ≤ 10 penyedia cocok; jasa baru dicocokkan balik ke Butuh terbuka | AC10: tidak memberi notifikasi ke penyedia laundry | 🗓 | |
| BE-15 | Pencarian hybrid pgvector (RRF) | Akurasi kueri golden set naik tanpa ubah API | 🗓 | |
| BE-16 | Auth email OTP (Auth.js + Resend, sesi di Neon), tanpa batasan domain | Login di HP & laptop | 🗓 | |
| BE-17 | Verifikasi nomor OTP SMS (Twilio Verify) → `phone_verified_at` | Menggantikan nilai 🧪 dari seed | 🗓 | |
| BE-18 | Panel admin `/admin` (cek `is_admin` di server): laporan, jeda jasa/postingan, blokir, statistik | Admin tidak bisa membaca chat kecuali pesan dilaporkan | 🗓 | |
| BE-19 | View metrik `0003_metrics.sql` + tabel `events` | Data uji lapangan bisa diekspor | 🗓 | |
| BE-20 | Cron harian: kedaluwarsa quote/Butuh/post, retensi, email pengingat | Jalan di Vercel Cron | 🗓 | |

### oper-agent

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| AG-10 | Tanya AI: tool calling (`search_services`, `get_service`, `compare_services`) maks 3 langkah, riwayat thread 30 hari | Pertanyaan lanjutan memicu pencarian baru | 🗓 | |
| AG-11 | Kuota harian (20 tamu / 60 akun), log `flagged` | Pesan ramah saat kuota habis | 🗓 | |
| AG-12 | "Tanya tentang jasa ini" di profil (jawab dari profil/FAQ, atau sarankan chat) | Tidak mengarang di luar FAQ | 🗓 | |
| AG-13 | Golden set + skrip `eval:assistant`, `eval:query`, `eval:draft` | Laporan akurasi di README | 🗓 | |
| AG-14 | Uji unit: fallback harga/waktu/area, guard, redaksi (≥ 20 variasi nomor) | Vitest hijau di CI | 🗓 | |

### oper-fe

| ID | Tiket | Kriteria selesai | Status | PIC |
|---|---|---|---|---|
| FE-20 | Sambungkan semua layar ke API Neon (ganti store lokal `oper-fe/src/lib/store.tsx`) | Dua perangkat bisa chat sungguhan | 🗓 | |
| FE-21 | Linimasa penyedia di Sekitar: posting buka slot/promo/libur, ikuti, notifikasi buka slot | Maks 3 postingan/hari, kedaluwarsa 7 hari | 🗓 | |
| FE-22 | Butuh publik `/b/[slug]` + OG image + "Salin untuk grup WA" | Pratinjau rapi di WhatsApp | 🗓 | |
| FE-23 | Ulasan dua arah + ulasan singkat publik + portofolio | Publik hanya agregat & ulasan termoderasi | 🗓 | |
| FE-24 | Chat lanjutan: foto, balasan cepat, blokir & lapor, peringatan transfer di muka, "Lanjut di WhatsApp" | Balas penawaran ≤ 3 ketukan | 🗓 | |
| FE-25 | Dasbor penyedia: dilihat, chat masuk, Butuh cocok, selesai, waktu balas, perkiraan pendapatan | Angka dari view metrik | 🗓 | |
| FE-26 | PWA lanjutan: Serwist offline shell, Web Push, app badge, panduan install iOS | Lighthouse installable lolos, uji Android + iPhone | 🗓 | |
| FE-27 | Unduh & hapus data saya (`/me`) | Sesuai prinsip UU PDP | 🗓 | |
| FE-28 | E2E Playwright `find-chat-done` | Jalan di CI | 🗓 | |

---

## P2 · Setelah kompetisi

Ruang komunitas (kos/RW) · peta area · rekap order penyedia volume tinggi · intake dari WhatsApp (share target) · verifikasi identitas opsional yang patuh UU PDP · multi-kota · bungkus TWA/Capacitor.

## Database

Database memakai **Neon** (Postgres serverless, integrasi Vercel). Skema SQL di [ARCHITECTURE §4](ARCHITECTURE.md#4-skema-database) tetap berlaku; bagian yang khusus Supabase (Auth, Realtime, `auth.uid()` di RLS) digantikan Auth.js, polling/SSE, dan otorisasi di server (BE-10..12, BE-16).

## Catatan simulasi di prototipe

Agar tidak ada klaim berlebih saat demo:
- Data jasa, penyedia, dan Butuh berasal dari seed (🧪). Status "nomor terverifikasi" diisi dari seed.
- Chat, penawaran, dan pekerjaan disimpan di perangkat (localStorage). Balasan dan penawaran penyedia **disimulasikan** agar alur bisa didemokan dari satu HP. Realtime dua perangkat menunggu BE-11.
- Tanya AI, parse kueri, kartu kebutuhan, dan draf jasa memakai model sungguhan bila `OPENAI_API_KEY` diisi; tanpa itu (atau `AGENT_DISABLED=1`) memakai mesin aturan, dan UI memberi label `AI` / `ATURAN`.
