# Tiket Backend (BE)

Database, auth, route handler, dan aturan yang menjaga status, uang, serta kontak. Kode baru diletakkan di
`oper-be/src/server/` (logika server) dan `oper-be/src/routes/` (route Hono), dengan skema di `oper-be/src/db/`.
Spesifikasi lengkap: [PRD § Spesifikasi Backend](../prd-oper-1.0.md#spesifikasi-backend) dan
[§ Status dan Aturan](../prd-oper-1.0.md#status-dan-aturan).

> Sebelum menulis route handler, baca panduan di `node_modules/next/dist/docs/` (Next 16, lihat `oper-fe/AGENTS.md`).
> Semua route yang menulis data **wajib** mengecek sesi dan kepemilikan/partisipan di server.

| ID | Tiket | PIC | Est. | Prioritas | Target | Status |
|---|---|---|---|---|---|---|
| BE-01 | Neon + skema + migrasi | Rizain | 4 j | Must | Sab 12 | ☐ |
| BE-02 | Seed ke DB | Rizain | 2 j | Must | Sab 12 | ☐ |
| BE-03 | Auth.js, akun demo, `access.ts` | Rizain | 4 j | Must | Min 13 | ☐ |
| BE-04 | API katalog dan layanan | Rizain | 3 j | Must | Min 13 | ☐ |
| BE-05 | API kebutuhan, tawarkan bantuan, tanya ≤3 | Rizain | 3 j | Must | Min 13 | ☐ |
| BE-06 | API percakapan: pesan, sync, inbox, dibaca | Adhimas | 4 j | Must | Min 13 | ☐ |
| BE-07 | API penawaran: kirim, ganti, tarik, tolak | Adhimas | 2 j | Must | Sen 14 | ☐ |
| BE-08 | Terima penawaran atomik | Rizain | 3 j | Must | Sen 14 | ☐ |
| BE-09 | Pembukaan kontak + penyamaran nomor di chat | Adhimas | 3 j | Must | Sen 14 | ☐ |
| BE-10 | State machine job + `job_events` | Adhimas | 3 j | Must | Sen 14 | ☐ |
| BE-11 | Pesanan langsung (Pesan sekarang) | Adhimas | 3 j | Must | Sel 15 | ☐ |
| BE-12 | Batas waktu otomatis + Vercel Cron | Adhimas | 2 j | Must | Sel 15 | ☐ |
| BE-13 | Bayar langsung (dicatat) | Rizain | 2 j | Must | Sel 15 | ☐ |
| BE-14 | Bayar lewat Oper (sandbox, ditahan/dilepas/refund) | Rizain | 8 j | Should | Rab 16–Kam 17 | ☐ |
| BE-15 | Review + balasan penyedia | Adhimas | 2 j | Must | Sel 15 | ☐ |
| BE-16 | Skor trust dari job terkonfirmasi | Rizain | 3 j | Should | Sel 15 | ☐ |
| BE-17 | Rambu keamanan chat + laporkan | Adhimas | 3 j | Should | Rab 16 | ☐ |
| BE-18 | Reset data demo | Rizain | 1 j | Must | Sel 15 | ☐ |
| BE-19 | Notifikasi kebutuhan cocok + kebutuhan sepi | Adhimas | 4 j | Could | – | ☐ |
| BE-20 | Sengketa sederhana | Rizain | 3 j | Could | – | ☐ |
| BE-21 | Vitest + CI + tes concurrency dan akses | Rusmin | 6 j | Must | Sab 12–Sel 15 | ☐ |
| BE-22 | Profil penyedia + isian layanan untuk knowledge base | Rizain | 4 j | Must | Min 13 | ☐ |

---

### BE-01 · Neon + skema + migrasi

**Bergantung:** – · **Membuka:** semua tiket BE

- Buat project Neon (free tier), simpan `DATABASE_URL` di Vercel (Production + Preview) dan `.env.local`. Jangan commit.
- Pilih **satu** lapisan query: SQL langsung dengan `@neondatabase/serverless`, atau Drizzle. Catat alasannya di ARCHITECTURE.md.
- Tabel sesuai PRD: `users`, `providers`, `services`, `packages`, `needs`, `conversations`, `messages`, `conversation_reads`, `quotes`, `offer_extracts`, `orders`, `jobs`, `job_events`, `payments`, `reviews`, `reports`.
- Constraint penting: `messages.seq bigserial UNIQUE`, index `(conversation_id, seq)`; `one_active_job_per_need`, `one_job_per_quote` (lihat BE-08); `reviews.job_id UNIQUE`; enum/check untuk semua kolom status.
- Skrip `npm run db:migrate` dan `npm run db:reset`.

**Selesai jika**
- [ ] Migrasi jalan dari DB kosong tanpa error, di lokal dan di Neon.
- [ ] Neon branch terpisah untuk tes (dipakai BE-21).
- [ ] Skema terdokumentasi singkat di ARCHITECTURE.md.

**File:** `oper-be/src/db/schema.sql` (atau `schema.ts`), `oper-be/src/db/migrate.ts`, `package.json`

### BE-02 · Seed ke DB

**Bergantung:** BE-01, DA-01

- Pindahkan `PROVIDERS`, `SERVICES`, `seedNeeds` dari `oper-be/src/seed.ts` ke DB. Penyedia seed punya `providers.user_id = null`.
- Buat akun demo (lihat BE-03) yang memiliki satu penyedia: **Laundry Bu Yati**.
- Idempoten: dijalankan dua kali tidak menggandakan data.

**Selesai jika**
- [ ] `npm run db:seed` mengisi 15 penyedia, 24 layanan, 6 kebutuhan contoh, dan akun demo.
- [ ] `seed.ts` tetap dipakai sebagai sumber, jadi tidak ada dua sumber data yang berbeda.

### BE-03 · Auth.js, akun demo, `access.ts`

**Bergantung:** BE-01

- Auth.js dengan credentials (email + password, di-hash) atau magic link. Sesi tersedia di semua route handler.
- Akun demo: **Sari** (peminta), **Laundry Bu Yati** (penyedia), plus satu peminta dan satu penyedia cadangan. `users.is_demo = true`, nomor telepon fiktif yang jelas fiktif.
- `/masuk?demo=<id>` tetap login sekali klik.
- `server/access.ts`: `requireUser()`, `requireParticipant(conversationId)`, `requireOwner(serviceId)`, `requireRole(role)`.

**Selesai jika**
- [ ] Login, daftar, keluar jalan di deploy.
- [ ] Route yang menulis data tanpa sesi mengembalikan 401, dan data orang lain mengembalikan 403 (dites di BE-21).
- [ ] Ganti peran peminta ↔ penyedia tetap jalan.

### BE-04 · API katalog dan layanan

**Bergantung:** BE-02, BE-03

- `GET /api/services` dengan filter kategori, area, harga maks, jemput. Ranking memakai `oper-be/search.ts` yang sudah ada (jangan ditulis ulang).
- `POST /api/services` (terbitkan dari draf), `PATCH /api/services/:id` (edit, `status: active|paused`, `daily_quota`). Hanya pemilik.
- Layanan `paused` tidak muncul di pencarian.

**Selesai jika**
- [ ] Layanan yang diterbitkan akun penyedia di laptop langsung bisa dicari dari HP peminta.
- [ ] Data publik tidak pernah memuat `users.phone`.

### BE-05 · API kebutuhan, tawarkan bantuan, tanya ≤3

**Bergantung:** BE-03, BE-06

- `GET/POST /api/needs`, `PATCH /api/needs/:id` (tutup oleh pemilik). Status `open → answered | expired | closed`.
- `POST /api/needs/:id/offer`: penyedia membuka percakapan dengan kartu kebutuhan sebagai pesan pertama (`origin = need`).
- `POST /api/ask`: peminta mengirim satu pertanyaan ke ≤3 layanan (`origin = ask`). Tolak jika >3 atau ada layanan yang `paused`.

**Selesai jika**
- [ ] Kebutuhan dari HP muncul di papan Sekitar di laptop (≤10 detik).
- [ ] "Tawarkan bantuan" dua kali tidak membuat dua percakapan.

### BE-06 · API percakapan: pesan, sync, inbox, dibaca

**Bergantung:** BE-01, BE-03

- `POST /api/conversations/:id/messages` body `{ id, kind, body }` → `INSERT … ON CONFLICT (id) DO NOTHING`.
- `GET /api/conversations/:id/sync?after=<seq>` → `{ messages[], conversation, quotes[], job, payment, contact }` dalam satu respons. Penerapan batas waktu (BE-12) dicek di sini secara idempoten.
- `GET /api/inbox?role=` → percakapan + `unread = last_seq − last_read_seq`. `POST /api/conversations/:id/read`.
- Respons **tidak boleh di-cache** (route dinamis, `no-store`).

**Selesai jika**
- [ ] Pesan yang dikirim dua kali dengan id yang sama hanya tersimpan sekali.
- [ ] Bukan partisipan → 403.
- [ ] Waktu respons sync < 300 ms di Neon untuk percakapan 100 pesan.

### BE-07 · API penawaran

**Bergantung:** BE-06

- `POST /api/quotes` (hanya penyedia partisipan): `total`, `unit`, `qty`, `when_text`, `includes`, `terms`. Juga menyimpan pesan `kind = quote`.
- Penawaran baru dari penyedia yang sama di percakapan yang sama → yang lama `superseded`, `version` naik.
- `POST /api/quotes/:id/decline` (peminta), `/withdraw` (penyedia, sebelum diterima).

**Selesai jika**
- [ ] Hanya satu penawaran `sent` per percakapan pada satu waktu.
- [ ] Status penawaran ikut tersinkron di kedua akun lewat BE-06.

### BE-08 · Terima penawaran atomik

**Bergantung:** BE-07 · **Menjawab:** Juri 1 ("dua approval bersamaan bisa bikin dua job?")

- Unique index: `jobs(need_id) WHERE need_id IS NOT NULL AND status <> 'cancelled'` dan `jobs(quote_id)`.
- `POST /api/quotes/:id/accept` body `{ version }`: satu statement CTE (atau `Pool` transaksi) persis seperti di [PRD § Penerimaan atomik](../prd-oper-1.0.md#penerimaan-atomik).
- Setelah berhasil: penawaran lain untuk kebutuhan yang sama → `superseded`; kebutuhan → `answered`; pesan sistem ke penyedia lain ("Peminta sudah memilih penyedia lain"); `job_events` pertama; panggil BE-09.
- Gagal → **409** dengan `reason: quote_unavailable | need_taken | version_changed`.

**Selesai jika**
- [ ] 10 request paralel untuk satu penawaran → tepat 1 job (BE-21).
- [ ] 2 penawaran berbeda untuk 1 kebutuhan diterima bersamaan → tepat 1 job.
- [ ] Penawaran yang diganti saat peminta sedang melihat versi lama → 409 `version_changed`.

### BE-09 · Pembukaan kontak + penyamaran nomor di chat

**Bergantung:** BE-08, BE-10 · **Menjawab:** Juri 1 ("kapan kontak mulai kelihatan di masing-masing akun?")

- `contact` di respons sync hanya diisi jika ada job `agreed | in_progress | done | confirmed | disputed` antara kedua partisipan, atau `cancelled/confirmed` kurang dari 7 hari.
- Saat job dibuat: isi `jobs.contact_open_at`, tambahkan pesan sistem ke percakapan yang terlihat oleh kedua pihak.
- Sebelum job: nomor HP/email di pesan teks disamarkan saat disimpan (pakai `redact()` dari `oper-be/src/agent/parse.ts`), dan teks aslinya tidak disimpan.

**Selesai jika**
- [ ] Request sync dari akun peminta dan penyedia sebelum deal tidak memuat nomor (dites).
- [ ] Setelah deal, kedua akun melihat nomor dan jam pembukaan yang sama.
- [ ] Akun ketiga tidak pernah melihat nomor.

### BE-10 · State machine job + `job_events`

**Bergantung:** BE-08

- `server/jobs.ts`: tabel transisi + aktor sesuai [PRD § Status job](../prd-oper-1.0.md#status-job). Satu fungsi `transition(jobId, to, actor, reason?)`.
- `POST /api/jobs/:id/transition` body `{ to, reason }`. Transisi ilegal → 422, aktor salah → 403.
- Jika metode bayar `oper`, `in_progress` hanya boleh setelah pembayaran `held`.
- Setiap transisi menulis `job_events` dan memperbarui timestamp terkait.

**Selesai jika**
- [ ] Penyedia tidak bisa `confirmed`; peminta tidak bisa `in_progress`.
- [ ] Timeline job bisa direkonstruksi dari `job_events`.

### BE-11 · Pesanan langsung (Pesan sekarang)

**Bergantung:** BE-10

- `POST /api/orders` (peminta, dari paket) → `pending`, `expires_at = now + 15 menit`, membuka percakapan `origin = order`.
- `POST /api/orders/:id/accept|decline` (penyedia pemilik), `/cancel` (peminta, sebelum diterima).
- `accept` → job `agreed` lewat jalur yang sama dengan BE-08 (termasuk BE-09).
- Penyedia seed tanpa akun: diterima otomatis oleh AG-04, berlabel simulasi.

**Selesai jika**
- [ ] Simulasi `ACCEPT_AFTER` di `orders.ts` tidak lagi dipakai untuk penyedia berakun.
- [ ] Pesanan yang lewat 15 menit → `expired` dan peminta diberi tahu.

### BE-12 · Batas waktu otomatis + Vercel Cron

**Bergantung:** BE-10, BE-11

- Fungsi `applyTimeouts()` untuk aturan di [PRD § Batas waktu otomatis](../prd-oper-1.0.md#batas-waktu-otomatis). Idempoten.
- Dipanggil di BE-06 (lazy) dan oleh `GET /api/cron/timeouts` (dilindungi `CRON_SECRET`, Vercel Cron harian).
- `done` tanpa konfirmasi 48 jam → `confirmed` oleh `system:auto_confirm`, lalu BE-14 melepas dana.
- Untuk demo: variabel `DEMO_TIMEOUT_SCALE` agar 48 jam bisa diperpendek di akun demo saja.

**Selesai jika**
- [ ] Akun penyedia tidak pernah macet di "menunggu konfirmasi".
- [ ] Memanggil cron dua kali tidak menghasilkan event ganda.

### BE-13 · Bayar langsung (dicatat)

**Bergantung:** BE-10

- `payments` dengan `method = direct`. `POST /api/payments/:id/mark` (peminta: `marked_paid`), `/receive` (penyedia: `received`).
- Tercatat di `job_events` atau `payments.events` dan muncul di timeline.

**Selesai jika**
- [ ] Hanya peminta yang bisa `mark`, hanya penyedia yang bisa `receive`.
- [ ] Ringkasan pendapatan penyedia (FE-09) menghitung `received`.

### BE-14 · Bayar lewat Oper (sandbox)

**Bergantung:** BE-10, BE-13

- Pilih gateway (Midtrans Snap atau Xendit) sandbox (PRD Hal Terbuka #3). Kunci server-only.
- `POST /api/payments/:id/checkout` → token/URL sandbox. `POST /api/payments/webhook` → verifikasi signature → `held`.
- `confirmed` → `released`; `cancelled` sebelum `in_progress` → `refunded`. Saldo penyedia: ditahan vs dilepas.
- Setiap perubahan saldo adalah baris ledger yang tidak diubah (append-only).

**Selesai jika**
- [ ] Bayar di sandbox dari HP → status `held` muncul di kedua akun lewat sync.
- [ ] Webhook dengan signature salah → 401 (dites).
- [ ] Badge **Sandbox** terlihat di semua layar pembayaran.

### BE-15 · Review + balasan penyedia

**Bergantung:** BE-10

- `POST /api/reviews` (peminta, hanya job `confirmed`, satu per job): `stars 1–5`, `tags[]`, `comment`. `POST /api/reviews/:id/reply` (penyedia, sekali).
- `GET /api/services/:id` memuat agregat rating dan review terbaru.

**Selesai jika**
- [ ] Review untuk job yang belum `confirmed` → 422. Review kedua → 409.

### BE-16 · Skor trust dari job terkonfirmasi

**Bergantung:** BE-15

- Ganti `trust` di `oper-be/src/search.ts` dengan rumus Final di [PRD § Skor pencarian](../prd-oper-1.0.md#skor-pencarian), memakai jumlah job `confirmed` dan rating (hanya jika review ≥ 3).
- Penyedia seed memakai angka seed sebagai baseline berlabel.

**Selesai jika**
- [ ] Setelah demo selesai (job dikonfirmasi + review), urutan/angka "job selesai" Bu Yati bertambah di pencarian.
- [ ] Unit test rumus di BE-21.

### BE-17 · Rambu keamanan chat + laporkan

**Bergantung:** BE-06

- `server/safety.ts` (aturan, bukan AI): deteksi permintaan transfer/DP sebelum `agreed`, ajakan pindah kanal sebelum `agreed`, penawaran > 2× tarif mulai layanan itu.
- Pesan tetap terkirim, tapi diberi `body.flags[]` sehingga penerima melihat peringatan (FE-11).
- `POST /api/reports` untuk pesan atau job.

**Selesai jika**
- [ ] ≥15 contoh kalimat (positif dan negatif) dites, termasuk bahasa gaul ("tf dulu ya kak").

### BE-18 · Reset data demo

**Bergantung:** BE-02

- `POST /api/demo/reset` (akun demo atau admin): hapus semua percakapan, penawaran, job, pembayaran, review milik akun demo, lalu seed ulang kebutuhan contoh.

**Selesai jika**
- [ ] Satu klik sebelum naik panggung mengembalikan kondisi awal demo dalam < 5 detik.

### BE-19 · Notifikasi kebutuhan cocok + kebutuhan sepi (Could)

- Inbox penyedia menandai kebutuhan baru yang cocok dengan kategori/area layanannya.
- Kebutuhan tanpa penawaran > 2 jam → disarankan ke penyedia cocok berikutnya; peminta diberi tahu.

### BE-20 · Sengketa sederhana (Could)

- `in_progress/done` → `disputed` oleh peminta lewat laporan; dana tetap `held`; admin memilih `confirmed` atau `cancelled` + `refunded`.

### BE-21 · Vitest + CI + tes concurrency dan akses

**Bergantung:** BE-01 (setup), BE-08 dan BE-09 (tes)

- Vitest di root, GitHub Actions `ci.yml`: typecheck, lint, unit, API test terhadap Neon branch tes.
- **Tes concurrency:** 10 `accept` paralel untuk satu penawaran; 2 penawaran untuk 1 kebutuhan diterima bersamaan.
- **Tes akses:** sync/pesan/penawaran orang lain → 403; kontak sebelum deal tidak keluar; transisi ilegal → 422; webhook signature salah → 401.
- Badge CI di README.

**Selesai jika**
- [ ] CI hijau di `develop`.
- [ ] Hasil tes terbaru dibaca oleh FE-13 (`/status`).

### BE-22 · Profil penyedia + isian layanan untuk knowledge base

**Bergantung:** BE-01, BE-03 · **Membuka:** BE-04, FE-21, AG-08

Spesifikasi: [PRD § Pendaftaran Penyedia dan Knowledge Base Agen](../prd-oper-1.0.md#pendaftaran-penyedia-dan-knowledge-base-agen).

- Kolom baru: `providers.base_area`; `services.pickup` (jsonb), `min_order`, `extra_fees`, `not_served[]`, `payment_methods[]`, `aliases[]`, `faq`, `field_sources`, `search_text` (generated, index trigram/FTS); `packages.includes[]`, `lead_time`.
- `extra_fees`: `[]` = "tidak ada", `null` = "belum disebut". Jangan pernah mengubah `null` menjadi 0.
- `POST/PATCH /api/providers` (profil) dan validasi `POST/PATCH /api/services`: wajib kategori, judul, ≥1 area, ≥1 paket, pilihan jemput; maksimal 8 FAQ; **tolak** isian yang memuat nomor telepon, email, atau URL (pakai pola `redact()`), dengan pesan "Peminta menghubungimu lewat chat Oper".
- Tidak ada kolom nomor WA di alur pendaftaran (lihat PRD Hal Terbuka #7).
- Seed (BE-02) mengisi field baru untuk 24 layanan contoh, termasuk FAQ yang sudah ada.

**Selesai jika**
- [ ] Layanan dengan isian lengkap tersimpan dan terbaca ulang tanpa kehilangan field (tes API).
- [ ] Isian dengan "0812…" atau "wa.me/…" ditolak 422.
- [ ] `search_text` memuat FAQ dan sebutan lain: query "londri" menemukan layanan yang alias-nya "londri".
