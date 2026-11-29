# TODO: Oper

Daftar kerja rinci sampai pengiriman semifinal (**30 Nov 23:59 WIB**) dan Final Day (**16 Des**). Milestone ringkas ada di [ROADMAP.md](ROADMAP.md).

Format: `[ ]` belum · `[x]` selesai · **PIC** = penanggung jawab · **Tenggat** = jam selesai.
Aturan umum:
- **Jangan menulis angka yang belum diukur.** Kalau sampel kecil, tulis n-nya.
- Semua data riset dianonimkan sejak dicatat. Jangan simpan nomor HP atau nama.
- Fitur yang masih mockup diberi label 🧪/🗓 di dokumen, UI, dan video.

---

## Ringkasan tenggat

| Kapan | Harus selesai |
|---|---|
| 29 Nov 13.00 | Survei tersebar, penyedia untuk wawancara sudah dihubungi, repo + deploy hidup |
| 29 Nov 23.00 | Hitungan chat selesai, 2–3 wawancara selesai, migrasi + intake jalan |
| 30 Nov 10.00 | Survei ditutup, alur permintaan → antrian → tawaran → selesai jalan |
| 30 Nov 12.00 | Uji awal selesai |
| 30 Nov 15.00 | Semua bagian proposal terisi |
| 30 Nov 18.00 | Video selesai diedit |
| 30 Nov 21.00 | Review silang selesai |
| **30 Nov 23.00** | **Terkirim** (buffer 1 jam) |

---

## A. Riset & bukti lapangan

### A1. Hitungan chat
**PIC:** *(isi)* · **Tenggat:** 29 Nov 23.00 · **Est.:** 3 jam

- [ ] Pilih 2–3 grup WA yang anggota tim sudah ikuti (angkatan/himpunan/jastip/kos), rentang **30 hari terakhir**
- [ ] Cari di X: `jastip itb`, `tebengan jatinangor`, `nebeng jatinangor`, `jasa angkut pindahan bandung itb`, `les kalkulus itb`, `butuh tebengan ganesha`
- [ ] Isi lembar koding (Google Sheet, satu baris = satu posting):

| kolom | isi |
|---|---|
| id | R001… |
| sumber | WA-A / WA-B / WA-C / X |
| tanggal_jam | waktu posting |
| jenis | permintaan / penawaran |
| kategori | tebengan / jastip / angkut / les / print / barang / lain |
| ada_balasan_publik | ya / tidak / tidak terlihat |
| jeda_balasan_pertama_menit | angka / kosong |
| diposting_ulang | ya / tidak |
| field_hilang | harga / waktu / lokasi / kontak (boleh lebih dari satu) |

- [ ] Hitung: permintaan per minggu, **% tanpa balasan publik**, **median jeda balasan**, % diposting ulang, % tanpa waktu/harga/lokasi
- [ ] Buat 2 chart: bar chart per kategori dan histogram jeda balasan
- [ ] Simpan 3–5 screenshot contoh (nama & nomor di-blur) untuk lampiran
- [ ] Tulis keterbatasan: balasan via japri tidak terlihat, jadi "% tanpa balasan publik" adalah batas atas

### A2. Wawancara penyedia
**PIC:** *(isi, 1–2 orang)* · **Tenggat:** 30 Nov 10.00 · **Target:** 5 penyedia, ±20 menit/orang (boleh call/chat)

- [ ] Rekrut: admin jastip (2), penyedia tebengan Ganesha–Jatinangor (1), jasa angkut/pindahan (1), les privat atau print/fotokopi sekitar kampus (1)
- [ ] Minta persetujuan: jawaban dipakai anonim untuk riset kompetisi
- [ ] Jalankan skrip:
  1. Ceritakan alur kerja satu minggu terakhir, dari orang pesan sampai selesai.
  2. Order/permintaan datang lewat mana saja? (grup, japri, story, X, Form)
  3. Bagaimana kamu mencatat order? Boleh lihat contoh catatannya (screenshot tanpa nama)?
  4. Berapa order/permintaan per minggu? Berapa lama waktu merekap?
  5. Kapan terakhir salah catat, lupa order, atau dobel booking? Apa akibatnya?
  6. Pernah ada permintaan yang terlewat atau telat kamu balas? Kenapa?
  7. Bagaimana kamu memberi tahu orang bahwa kamu buka slot/rute?
  8. Apa yang sudah kamu coba untuk merapikan ini (Form, WA Business, bot)? Kenapa berhenti atau lanjut?
  9. *(Tunjukkan prototipe/mockup 1 menit.)* Apa yang paling berguna? Apa yang membuatmu tidak mau pakai?
  10. Boleh kami hubungi lagi untuk uji coba 7–15 Des?
- [ ] Rangkum ke tabel: peran · volume/minggu · cara rekap · waktu rekap · insiden error · bersedia uji (ya/tidak)
- [ ] Pilih 3 kutipan paling kuat (verbatim, anonim)
- [ ] Revisi persona di [PRD §4](PRD.md#4-pengguna--persona) berdasarkan hasil wawancara
- [ ] Catat penyedia/komunitas yang bersedia menjadi mitra pilot, dan simpan bukti persetujuannya

### A3. Survei peminta
**PIC:** *(isi)* · **Tenggat:** sebar 29 Nov 13.00, tutup 30 Nov 10.00 · **Target:** n ≥ 30, isi ≤ 3 menit

- [ ] Buat Google Form:
  1. Status: mahasiswa ITB (angkatan) / mahasiswa kampus lain / warga sekitar kampus
  2. Dalam 1 bulan terakhir, layanan apa yang kamu cari dari sesama atau penyedia sekitar kampus? (tebengan, jastip, angkut/pindahan, les, print/jilid, barang bekas, lainnya)
  3. Di mana kamu mencarinya? (grup WA, story, X/menfess, japri teman, IG, marketplace, lainnya)
  4. Berapa grup/tempat yang kamu cek untuk satu kebutuhan? (1 / 2–3 / 4+)
  5. Permintaan terakhirmu: berapa lama sampai ada yang merespons? (<15 mnt / 15–60 mnt / 1–6 jam / >6 jam / tidak ada)
  6. Pernah batal/menyerah karena tidak ada respons atau tidak menemukan penyedia? (ya/tidak, berapa kali)
  7. Skala 1–5: "Saya tahu harus menghubungi siapa saat butuh layanan tersebut."
  8. Skala 1–5: "Saya bisa membandingkan tarif/jadwal penyedia dengan mudah."
  9. Kalau ada tempat untuk menulis permintaan sekali lalu penyedia yang cocok menghubungimu, seberapa mungkin kamu pakai? (1–5)
  10. (opsional) Email untuk ikut uji coba
  + checkbox persetujuan: data dipakai anonim untuk riset
- [ ] Sebar ke ≥ 5 grup (angkatan, himpunan, unit, kos)
- [ ] Olah: % cek ≥ 2 tempat, distribusi waktu respons, % pernah menyerah, rata-rata Q7/Q8, % minat ≥ 4
- [ ] Buat 1–2 chart

### A4. Analisis alternatif
**PIC:** *(isi)* · **Tenggat:** 30 Nov 12.00 · **Est.:** 1,5 jam

- [ ] Coba langsung: WhatsApp Business (katalog + label), Google Form + Sheet, satu bot Telegram jastip (kalau ada), Carousell/FB Marketplace, dan marketplace kampus [2][3][4]
- [ ] Verifikasi dan perbaiki tabel alternatif di [PRD §2.2](PRD.md#22-alternatif-yang-ada), termasuk **kelebihan nyata** tiap alternatif
- [ ] Tulis 1 paragraf: kenapa penyedia tetap di WA dan apa yang Oper tambahkan di atasnya

### A5. Masukkan bukti ke dokumen
- [ ] Perbarui [PRD §2.1](PRD.md#21-bukti) dengan angka nyata dari A1–A3
- [ ] Perbarui target pembanding di [PRD §9](PRD.md#9-metrik-keberhasilan) (median jeda grup WA dari A1)

---

## B. Uji awal & uji lapangan

### B1. Uji awal sebelum pengiriman (30 Nov 10.00–12.00)

**Uji akurasi ekstraksi**
- [ ] Golden set 20 pesan (8 penawaran, 8 permintaan, 4 batch order) + `*.expected.json`
- [ ] Jalankan `pnpm eval`, catat akurasi niat, split, harga/tarif, kategori, rute/area, dan **jumlah halusinasi**

**Uji alur permintaan → tawaran (simulasi)**
- [ ] 3 peminta + 2 penyedia (teman/penyedia dari A2), 3 permintaan: tebengan, jastip, angkut
- [ ] Ukur: detik dari terbit → notifikasi di antrian penyedia yang cocok → tawaran → diterima
- [ ] Cek bahwa penyedia yang tidak cocok **tidak** menerima notifikasi
- [ ] Catat sebagai "sesi terkontrol". Waktu respons di lapangan bergantung pada ketersediaan penyedia.

**Uji rekap order** *(hanya jika `/recap` sudah jalan; jika belum, pindahkan ke B2)*
- [ ] Susun 2 transkrip chat order jastip setara, masing-masing **30 order**, dengan variasi: singkatan, "sama kayak kemarin", revisi, harga slang, 2 order batal. Transkrip sintetis bergaya nyata + kunci jawaban.
- [ ] n = 3–5 peserta. Kondisi manual (rekap ke spreadsheet) vs Oper, urutan diacak, transkrip berbeda per kondisi.
- [ ] Catat waktu dan error: item salah, qty salah, harga salah, order terlewat, order batal ikut terhitung
- [ ] Laporkan median per kondisi dan tulis n-nya

### B2. Uji lapangan (7–15 Des)
**PIC:** *(isi)*

- [ ] Rekrut 15 peminta (campuran angkatan) + 5 penyedia (dari A2)
- [ ] Protokol peminta: 3 tugas (cari tebengan, minta jastip, cari barang). Bandingkan **grup WA vs Oper**, urutan diacak. Ukur waktu sampai tawaran pertama dan keberhasilan.
- [ ] Protokol penyedia: umumkan 1 layanan dari pesan WA, tangani 5 permintaan di antrian, rekap 30 order (manual vs Oper)
- [ ] SUS terpisah untuk peminta dan penyedia
- [ ] Ambil data dari `v_request_metrics` + `events`
- [ ] Analisis: time to first offer, fulfilment rate 24 jam, waktu & error rekap, waktu terbit layanan, SUS
- [ ] Catat 3 isu teratas → masuk tugas Final Day #2
- [ ] Tulis laporan singkat (1 halaman) untuk README dan deck

---

## C. Kode prototipe

Item **wajib jalan sebelum rekam video (30 Nov 15.00)** ditandai ★. Detail teknis ada di [ARCHITECTURE.md](ARCHITECTURE.md).

| # | Item | Peran | Est. | Tenggat |
|---|---|---|---|---|
| ★ C1 | Init Next.js + Tailwind + shadcn + Supabase, deploy Vercel (link publik) | B | 2 j | 29 Nov 14.00 |
| ★ C2 | Migrasi `0001_init.sql` (listings, requests, request_routes, offers, notifications, events) + trigger status + RLS | B | 3 j | 29 Nov 18.00 |
| ★ C3 | `lib/privacy/redact.ts` + 20 kasus uji nomor HP | A | 1 j | 29 Nov 16.00 |
| ★ C4 | `extract` (offer/request/order_batch) + fallback + cek silang angka | A | 4 j | 29 Nov 22.00 |
| ★ C5 | `/new` paste → draft → review → terbit (penawaran & permintaan) | C | 3 j | 29 Nov 23.00 |
| ★ C6 | `route_request` + `match_listing` + notifikasi Realtime | B | 2,5 j | 30 Nov 03.00 |
| ★ C7 | `/queue`: antrian, kirim tawaran, tolak, mulai, selesai | D | 3 j | 30 Nov 06.00 |
| ★ C8 | `/requests/[id]`: tawaran masuk, terima, wa.me prefilled | C | 2 j | 30 Nov 08.00 |
| ★ C9 | Seed: 15 penyedia, 40 penawaran, 30 permintaan | A + B | 1 j | 30 Nov 08.00 |
| ★ C10 | Komponen label status ✅/🧪/🗓 + halaman "Status fitur" | C | 0,5 j | 30 Nov 09.00 |
| C11 | Hitung biaya OpenAI per 1.000 intake dari log token, lalu tulis di ARCHITECTURE §2 | A | 0,5 j | 30 Nov 12.00 |
| C12 | `/explore` search + chip filter + "Jadikan permintaan" | D | 2,5 j | 30 Nov 10.00 |
| C13 | Golden set 20 + `pnpm eval` (B1) | A | 1,5 j | 30 Nov 10.00 |
| C14 | `/recap` rekap order + ekspor CSV | A + C | 4 j | 30 Nov 12.00 *(opsional)* atau M2 |
| C15 | Share target Android + "Tempel dari clipboard" | C | 1,5 j | M2 |
| C16 | Kuota layanan + auto-jeda | B + D | 2 j | M2 |
| C17 | Cron eskalasi 15 menit + cron harian | B | 2 j | M2 |
| C18 | `/r/[slug]` + OG image + "Salin untuk grup WA" | C | 2 j | M2 |
| C19 | Web Push | B | 2 j | M2 |
| C20 | Lapor + moderasi + rate limit + panduan keamanan | B + D | 2 j | M2 |
| C21 | `0003_metrics.sql` view metrik | B | 1 j | M2 |
| C22 | E2E `service-flow.spec.ts` | A | 1,5 j | M2 |
| C23 | `/community` dasbor koordinator | B + D | 3 j | Final Day |

Bukti progres yang disiapkan bersama kode:
- [ ] Link deploy + 3 akun demo (peminta, penyedia, koordinator)
- [ ] Screenshot tiap layar yang sudah jadi (mobile 375px)
- [ ] Commit atas nama masing-masing anggota
- [ ] README: daftar fitur dengan status, keterbatasan yang diketahui, cara menjalankan lokal
- [ ] Status di [PRD §11](PRD.md#11-ruang-lingkup-rilis--status) diperbarui sesuai kenyataan

---

## D. Proposal (PDF, maks. 10 halaman isi, bahasa Inggris)

**PIC penyusun akhir:** *(isi)* · **Tenggat isi:** 30 Nov 15.00 · **Tenggat final:** 30 Nov 21.00

Bagian mengikuti daftar wajib di Handbook. Anggaran halaman:

| Bagian | Hal | Isi | PIC | Status |
|---|---|---|---|---|
| Project and Team Identity | 0,5 | Judul, nama tim, Case 2, anggota + peran + kontribusi | *(isi)* | [ ] |
| Problem and User Analysis | 2 | 3 masalah inti dengan angka dari A1–A3; metodologi + keterbatasan (1 paragraf); persona dari A2; tabel alternatif (A4); 1–2 chart | *(isi)* | [ ] |
| Proposed Solution | 2 | Nilai yang ditawarkan; pemetaan masalah → *faster responses / fewer errors / easier access*; user journey dua sisi; state machine permintaan; tabel tahap → kebutuhan → fitur; scope (prototipe / Final Day / nanti); fitur pembeda | *(isi)* | [ ] |
| Technical Design | 2 | Diagram arsitektur; tabel kebutuhan → keputusan → alternatif ditolak; skema data inti; agent + fallback + redaksi; tabel data & privasi; dependensi + biaya | *(isi)* | [ ] |
| Development Plan | 1,5 | Milestone bertanggal; progres aktual dengan label ✅/🧪/🗓 + screenshot + link; kontribusi per anggota; daftar tugas Final Day bernomor + estimasi jam | *(isi)* | [ ] |
| Validation and Impact | 1,5 | Hasil uji awal (B1) dengan n; rencana uji lapangan (B2) + metrik; risiko & mitigasi; privasi; keberlanjutan (mitra pilot, biaya, musim puncak, replikasi) | *(isi)* | [ ] |
| References and Declaration | (di luar 10 hal) | Sitasi [1]–[4] + sumber data primer; pengungkapan sumber pihak ketiga dan bantuan AI yang material; deklarasi orisinalitas bertanda tangan | *(isi)* | [ ] |

Kalimat posisi (dipakai konsisten di proposal, video, README):
> *Oper: Turning WhatsApp Requests into a Trackable Service Flow for Small Service Providers Around Campus.* Small service providers around ITB (jastip runners, ride-sharers, movers, tutors, print shops) run their business inside busy WhatsApp groups. Requests get buried, answered late, double-booked, or copied by hand into notes. Oper turns a shared chat message into a structured request, routes it to providers who match its route and schedule, and tracks it from open to done.

Pemeriksaan sebelum ekspor:
- [ ] Format sesuai Handbook (font, spasi, margin 2,5 cm), ≤ 10 halaman isi
- [ ] Setiap klaim di bagian Problem punya sumber (sitasi atau data A1–A3)
- [ ] Tidak ada angka yang belum diukur
- [ ] Label ✅/🧪/🗓 sama dengan UI dan video
- [ ] Angka di proposal = angka di video
- [ ] Konsisten dengan abstrak preliminary (intake pesan WA, structuring, pencarian bahasa bebas, permintaan yang memberi tahu penyedia, email kampus, kontak atas permintaan)

---

## E. Video

**PIC:** *(isi)* · **Tenggat rekam:** 30 Nov 15.00–17.00 · **Tenggat edit:** 30 Nov 18.00

Ketentuan: ≤ 2 menit (target 115 dtk), ≥ 1080p, audio jelas, narasi/subtitle bahasa Inggris, memperkenalkan tim, masalah dan solusi, user flow/prototipe, serta yang sudah selesai vs belum.

| Detik | Visual | Narasi |
|---|---|---|
| 0–10 | 4 anggota + nama, logo Oper, "Case 2" | "We're Gedagedigedagedahack. Oper is our project for Case 2: making everyday services easier to access and manage." |
| 10–30 | Chat WA ramai (blur), angka A1/A3 muncul bertahap | "Around ITB, rides, errands and moving help run on WhatsApp. In the last 30 days we counted [N] requests in [k] groups: [X]% got no public reply, and the median wait was [Y] minutes. Providers we interviewed copy orders by hand." |
| 30–40 | Diagram: request → structured → routed → tracked | "Oper adds the missing service layer on top of WhatsApp: it structures requests, routes them to matching providers, and tracks them until they're done." |
| 40–90 | **Demo nyata dua layar**: HP peminta menulis permintaan → kartu rapi dengan "Not stated" → antrian penyedia di laptop menerima notifikasi → tawaran → peminta terima → WhatsApp prefilled → status "Done" | Narasi singkat per langkah |
| 90–105 | Hasil uji awal (B1) + n | Sebut hasil nyata saja, beserta ukuran sampel |
| 105–115 | Checklist ✅/🗓 | "Working now: [daftar ✅]. Next, for Final Day: [daftar 🗓]." |

- [ ] Isi placeholder [N], [k], [X], [Y] dengan angka nyata dari A1. Hapus kalimatnya jika angkanya belum ada.
- [ ] Label pojok layar: **Working prototype** / **Simulated data** / **Planned**
- [ ] Rekam narasi terpisah (ruang sunyi), subtitle terbaca di HP
- [ ] Cek akhir: durasi, resolusi, audio, dan angka sama dengan proposal

---

## F. Review silang (30 Nov 18.00–21.00)

- [ ] Setiap anggota membaca bagian proposal milik anggota lain dan mencatat: klaim tanpa sumber, istilah yang tidak konsisten, dan fitur yang ditulis "sudah jadi" padahal belum
- [ ] Satu orang menonton video tanpa membaca proposal: apakah masalah, solusi, dan alurnya bisa dipahami?
- [ ] Cocokkan: proposal ↔ video ↔ README ↔ aplikasi yang di-deploy
- [ ] Perbaiki, ekspor PDF, unggah video, **kirim sebelum 23.00**

---

## G. Setelah pengiriman

- [ ] Perbarui status [PRD §11](PRD.md#11-ruang-lingkup-rilis--status) dan ROADMAP
- [ ] Kirim terima kasih + jadwal uji ke penyedia/responden yang bersedia
- [ ] Hapus data riset mentah yang tidak lagi diperlukan; simpan hanya agregat
- [ ] Rencanakan M2 per orang (lihat [ROADMAP](ROADMAP.md#m2--pengembangan--uji-lapangan-115-des--p1))
