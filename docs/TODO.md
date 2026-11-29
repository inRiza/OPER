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

- [ ] Pilih 3 grup WA yang anggota tim sudah ikuti, **minimal 1 grup lingkungan/kos/RW** (bukan hanya grup angkatan), rentang **30 hari terakhir**
- [ ] Cari di X dan grup Facebook lingkungan (mis. grup info Dago/Sekeloa/Jatinangor): `jastip itb`, `tebengan jatinangor`, `jasa angkut pindahan dago`, `laundry antar jemput sekeloa`, `tukang servis dago`, `butuh tukang cisitu`, `les privat dago`
- [ ] Isi lembar koding (Google Sheet, satu baris = satu posting):

| kolom | isi |
|---|---|
| id | R001… |
| sumber | WA-A / WA-B / WA-C / X |
| tanggal_jam | waktu posting |
| jenis | permintaan / penawaran |
| kategori | tebengan / jastip / angkut / laundry / bersih-bersih / servis / les / print / barang / lain |
| ada_balasan_publik | ya / tidak / tidak terlihat |
| jeda_balasan_pertama_menit | angka / kosong |
| diposting_ulang | ya / tidak |
| field_hilang | harga / waktu / lokasi / kontak (boleh lebih dari satu) |

- [ ] Hitung: permintaan per minggu, **% tanpa balasan publik**, **median jeda balasan**, % diposting ulang, % tanpa waktu/harga/lokasi
- [ ] Buat 2 chart: bar chart per kategori dan histogram jeda balasan
- [ ] Simpan 3–5 screenshot contoh (nama & nomor di-blur) untuk lampiran
- [ ] Tulis keterbatasan: balasan via japri tidak terlihat, jadi "% tanpa balasan publik" adalah batas atas

### A2. Wawancara penyedia
**PIC:** *(isi, 1–2 orang)* · **Tenggat:** 30 Nov 10.00 · **Target:** 6 penyedia, ±20 menit/orang (boleh call/chat/datang langsung)

- [ ] Rekrut **campuran, minimal 3 bukan mahasiswa**: admin jastip (1), penyedia tebengan (1), laundry kiloan antar-jemput (1), jasa angkut/pindahan (1), servis elektronik/tukang (1), les privat atau print/fotokopi (1)
- [ ] Rekrut juga **1 koordinator** (pengelola kos, pengurus RW, atau admin grup lingkungan). Tanyakan: seberapa sering penghuni/warga bertanya "ada yang tahu tukang/laundry/angkut?", bagaimana ia menjawab, dan maukah ia mencoba ruang komunitas.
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
  9. Bagaimana pelanggan baru tahu bahwa kamu bisa dipercaya? Pernah ditipu atau dibatalkan mendadak?
  10. *(Tunjukkan prototipe/mockup 1 menit.)* Apa yang paling berguna? Apa yang membuatmu tidak mau pakai? Apakah verifikasi nomor lewat SMS terasa wajar?
  11. Boleh kami hubungi lagi untuk uji coba 7–15 Des?
- [ ] Rangkum ke tabel: jenis layanan · volume/minggu · cara rekap · waktu rekap · insiden error · cara membangun kepercayaan · bersedia uji (ya/tidak). Status mahasiswa/bukan dicatat **hanya** di sheet riset untuk memastikan sampel beragam, dan tidak masuk aplikasi.
- [ ] Pilih 3 kutipan paling kuat (verbatim, anonim)
- [ ] Revisi persona di [PRD §4](PRD.md#4-pengguna--persona) berdasarkan hasil wawancara
- [ ] Catat penyedia/komunitas yang bersedia menjadi mitra pilot, dan simpan bukti persetujuannya

### A3. Survei peminta
**PIC:** *(isi)* · **Tenggat:** sebar 29 Nov 13.00, tutup 30 Nov 10.00 · **Target:** n ≥ 30, isi ≤ 3 menit

- [ ] Buat Google Form:
  1. Kamu tinggal/beraktivitas di area mana? (Ganesha/Tamansari, Dago, Cisitu, Sekeloa, Tubagus Ismail, Jatinangor, lainnya) dan kategori responden (mahasiswa / warga / pekerja / pemilik usaha). Dipakai hanya untuk memastikan sampel beragam.
  2. Dalam 1 bulan terakhir, layanan apa yang kamu cari di sekitar tempat tinggalmu? (tebengan, jastip/antar, angkut/pindahan, laundry, bersih-bersih, servis/perbaikan, les, print/jilid, barang bekas, lainnya)
  3. Di mana kamu mencarinya? (grup WA kos/RW/angkatan, story, X, grup Facebook, japri/kenalan, IG, aplikasi jasa, marketplace, lainnya)
  4. Berapa grup/tempat yang kamu cek untuk satu kebutuhan? (1 / 2–3 / 4+)
  5. Permintaan terakhirmu: berapa lama sampai ada yang merespons? (<15 mnt / 15–60 mnt / 1–6 jam / >6 jam / tidak ada)
  6. Pernah batal/menyerah karena tidak ada respons atau tidak menemukan penyedia? (ya/tidak, berapa kali)
  7. Skala 1–5: "Saya tahu harus menghubungi siapa saat butuh layanan tersebut."
  8. Skala 1–5: "Saya bisa membandingkan tarif/jadwal penyedia dengan mudah."
  9. Kalau ada tempat untuk menulis permintaan sekali lalu penyedia yang cocok menghubungimu, seberapa mungkin kamu pakai? (1–5)
  10. Apa yang paling membuatmu percaya pada penyedia yang belum kamu kenal? (direkomendasikan pengelola kos/RW, nomor terverifikasi, sudah banyak menyelesaikan layanan, ulasan, kenal langsung, lainnya)
  11. (opsional) Email untuk ikut uji coba
  + checkbox persetujuan: data dipakai anonim untuk riset
- [ ] Sebar ke ≥ 5 grup, **minimal 2 grup kos/lingkungan** di luar grup angkatan; minta bantuan pengelola kos/koordinator dari A2
- [ ] Olah: % cek ≥ 2 tempat, distribusi waktu respons, % pernah menyerah, rata-rata Q7/Q8, % minat ≥ 4, sinyal kepercayaan paling dipilih (Q10)
- [ ] Buat 1–2 chart

### A4. Analisis alternatif
**PIC:** *(isi)* · **Tenggat:** 30 Nov 12.00 · **Est.:** 1,5 jam

- [ ] Coba langsung: WhatsApp Business (katalog + label), Google Form + Sheet, satu bot Telegram jastip (kalau ada), grup Facebook jasa lingkungan, marketplace kampus [2][3][4], Fiverr
- [ ] Cari **aplikasi jasa on-demand lokal yang masih aktif per Nov 2026** (kebersihan, servis AC/elektronik, tukang) dan catat nama, kategori, area layanan, dan cara pemesanannya. **Jangan memakai GoClean/GoMassage sebagai contoh tanpa cek.** Setahu tim, layanan GoLife tersebut sudah ditutup Gojek tahun 2020. Pastikan dari sumber berita sebelum menulis apa pun tentangnya.
- [ ] Verifikasi dan perbaiki tabel alternatif di [PRD §2.2](PRD.md#22-alternatif-yang-ada), termasuk **kelebihan nyata** tiap alternatif. Ganti baris "Aplikasi jasa on-demand per kategori" dengan nama aplikasi yang sudah dicek.
- [ ] Tulis 1 paragraf: kenapa penyedia tetap di WA dan apa yang Oper tambahkan di atasnya

### A5. Masukkan bukti ke dokumen
- [ ] Perbarui [PRD §2.1](PRD.md#21-bukti) dengan angka nyata dari A1–A3
- [ ] Perbarui target pembanding di [PRD §9](PRD.md#9-metrik-keberhasilan) (median jeda grup WA dari A1)
- [ ] Revisi persona: ganti persona hipotesis dengan pola dari wawancara (tanpa nama asli)

### A6. Verifikasi sumber sekunder
**PIC:** *(isi)* · **Tenggat:** 30 Nov 12.00 · **Est.:** 45 menit

- [ ] APJII 2024: buka laporan survei, catat angka pengguna internet dan penetrasi yang **persis**, beserta halaman/tautan
- [ ] BPS Agustus 2023: pastikan TPT 5,32% dari publikasi resmi. Pertimbangkan memakai data yang lebih baru (Agustus 2025/Februari 2026) kalau tersedia.
- [ ] Laporan e-Conomy SEA (Google, Temasek, Bain): **jangan mengutip angka "USD 146 miliar pada 2025"** dari dokumen latar tanpa membuka laporannya. Pakai edisi terbaru dan kutip angka yang tertulis di sana, atau jangan dipakai sama sekali.
- [ ] Kutip dari **sumber primer**, bukan dari dokumen ZonaUang. Tulis ulang dengan kata-kata sendiri.
- [ ] Perbarui referensi [5]–[7] di [PRD §13](PRD.md#13-referensi)

---

## B. Uji awal & uji lapangan

### B1. Uji awal sebelum pengiriman (30 Nov 10.00–12.00)

**Uji akurasi ekstraksi**
- [ ] Golden set 20 pesan (8 penawaran, 8 permintaan, 4 batch order) + `*.expected.json`
- [ ] Jalankan `pnpm eval`, catat akurasi niat, split, harga/tarif, kategori, rute/area, dan **jumlah halusinasi**

**Uji alur permintaan → tawaran (simulasi)**
- [ ] 3 peminta + 2 penyedia (idealnya 1 penyedia bukan mahasiswa dari A2), 3 permintaan: laundry, jastip, angkut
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

- [ ] Rekrut 15 peminta (mahasiswa dan warga) + 6 penyedia (dari A2, ≥ 3 bukan mahasiswa) + 1 koordinator dengan 1 ruang komunitas nyata
- [ ] Protokol peminta: 3 tugas (minta laundry/angkut, minta jastip, cari barang). Bandingkan **grup WA vs Oper**, urutan diacak. Ukur waktu sampai tawaran pertama dan keberhasilan.
- [ ] Protokol penyedia: verifikasi nomor, umumkan 1 layanan dari pesan WA, tangani 5 permintaan di antrian, rekap 30 order (manual vs Oper)
- [ ] Protokol koordinator: buat ruang, undang anggota, akui 2 penyedia, salin rekap harian ke grup selama 5 hari, lalu wawancara singkat
- [ ] SUS terpisah untuk peminta dan penyedia; bandingkan SUS penyedia mahasiswa vs bukan (hanya di analisis riset) untuk mengecek apakah Oper sama mudahnya bagi semua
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
| ★ C2 | Migrasi `0001_init.sql` (profiles tanpa kolom status, listings, requests, request_routes, offers, feedback, communities, notifications, events) + trigger status + RLS berbasis `is_phone_verified` | B | 3,5 j | 29 Nov 18.00 |
| ★ C3 | `lib/privacy/redact.ts` + 20 kasus uji nomor HP | A | 1 j | 29 Nov 16.00 |
| ★ C4 | `extract` (offer/request/order_batch) + fallback + cek silang angka | A | 4 j | 29 Nov 22.00 |
| ★ C5 | `/new` paste → draft → review → terbit (penawaran & permintaan) | C | 3 j | 29 Nov 23.00 |
| ★ C6 | `route_request` + `match_listing` + notifikasi Realtime | B | 2,5 j | 30 Nov 03.00 |
| ★ C7 | `/queue` + `/board`: antrian, papan permintaan, kirim tawaran, tolak, mulai, selesai | D | 3,5 j | 30 Nov 06.00 |
| ★ C8 | `/requests/[id]`: tawaran masuk + badge penyedia, terima, wa.me prefilled | C | 2 j | 30 Nov 08.00 |
| ★ C9 | Seed: 15 penyedia campuran (jastip, laundry, angkut, servis, les), 40 penawaran, 30 permintaan, 2 ruang komunitas; `phone_verified_at` diisi untuk akun demo (🧪) | A + B | 1 j | 30 Nov 08.00 |
| ★ C10 | Komponen label status ✅/🧪/🗓 + halaman "Status fitur" | C | 0,5 j | 30 Nov 09.00 |
| C11 | Hitung biaya OpenAI per 1.000 intake dari log token + biaya OTP SMS per 100 penyedia (harga resmi penyedia SMS ke nomor Indonesia), lalu tulis di ARCHITECTURE §2 | A | 0,5 j | 30 Nov 12.00 |
| C12 | `/explore` search + chip filter + "Jadikan permintaan" | D | 2,5 j | 30 Nov 10.00 |
| C13 | Golden set 20 + `pnpm eval` (B1) | A | 1,5 j | 30 Nov 10.00 |
| C14 | `/recap` rekap order + ekspor CSV | A + C | 4 j | 30 Nov 12.00 *(opsional)* atau M2 |
| C15 | Share target Android + "Tempel dari clipboard" | C | 1,5 j | M2 |
| C16 | Kuota layanan + auto-jeda | B + D | 2 j | M2 |
| C17 | Cron eskalasi 15 menit + cron harian | B | 2 j | M2 |
| C18 | `/r/[slug]` + OG image + "Salin untuk grup WA" | C | 2 j | M2 |
| C19 | Web Push | B | 2 j | M2 |
| C20 | Lapor + jeda otomatis + moderasi + rate limit + batas akun baru + panduan keamanan | B + D | 2,5 j | M2 |
| C21 | `0003_metrics.sql` view metrik | B | 1 j | M2 |
| C22 | E2E `service-flow.spec.ts` | A | 1,5 j | M2 |
| C24 | Verifikasi nomor HP: Supabase Phone Auth + Twilio Verify, `/verify-phone`, trigger `phone_verified_at` | B + C | 2,5 j | M2 |
| C25 | Ruang komunitas: buat, gabung via link, akui penyedia, `community_digest` + "Salin rekap untuk grup" | B + D | 4 j | M2 |
| C26 | Konfirmasi selesai + rekomendasi + agregat di `/p/[id]` | C + B | 2 j | M2 |
| C27 | Unduh & hapus data saya (`/me`) | B | 1,5 j | M2 |
| C23 | `/c/[slug]/stats` dasbor koordinator | B + D | 3 j | Final Day |

Bukti progres yang disiapkan bersama kode:
- [ ] Link deploy + 3 akun demo (peminta, penyedia terverifikasi, koordinator)
- [ ] Cek: tidak ada teks "mahasiswa", "kampus", atau "email kampus" sebagai syarat/label di UI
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
| Problem and User Analysis | 2 | Konteks nasional singkat (A6); masalah inti dengan angka dari A1–A3; metodologi + keterbatasan (1 paragraf); persona dari A2 (campuran penyedia, tanpa label status); tabel alternatif (A4); 1–2 chart | *(isi)* | [ ] |
| Proposed Solution | 2 | Nilai yang ditawarkan; pemetaan masalah → *faster responses / fewer errors / easier access*; user journey dua sisi + komunitas; state machine permintaan; tabel tahap → kebutuhan → fitur; **model kepercayaan terbuka untuk semua** (tingkat akun, badge, kenapa tanpa email kampus/KTP); scope (prototipe / Final Day / nanti); fitur pembeda | *(isi)* | [ ] |
| Technical Design | 2 | Diagram arsitektur; tabel kebutuhan → keputusan → alternatif ditolak; skema data inti; agent + fallback + redaksi; RLS berbasis verifikasi nomor; tabel data & privasi (UU PDP); dependensi + biaya (LLM + SMS) | *(isi)* | [ ] |
| Development Plan | 1,5 | Milestone bertanggal; progres aktual dengan label ✅/🧪/🗓 + screenshot + link; kontribusi per anggota; daftar tugas Final Day bernomor + estimasi jam | *(isi)* | [ ] |
| Validation and Impact | 1,5 | Hasil uji awal (B1) dengan n; rencana uji lapangan (B2) + metrik; risiko & mitigasi; privasi; keberlanjutan (mitra pilot, biaya, musim puncak, replikasi) | *(isi)* | [ ] |
| References and Declaration | (di luar 10 hal) | Sitasi [1]–[7] + sumber data primer; pengungkapan sumber pihak ketiga dan bantuan AI yang material; **catatan bahwa dokumen rencana proyek mata kuliah ZonaUang (2025) hanya dipakai sebagai bacaan latar**; deklarasi orisinalitas bertanda tangan | *(isi)* | [ ] |

Kalimat posisi (dipakai konsisten di proposal, video, README):
> *Oper: Turning WhatsApp Requests into a Trackable Service Flow for Neighborhood Service Providers.* Around ITB, everyday services such as errands, rides, moving help, laundry, small repairs and tutoring are offered by students, residents and small businesses alike, and they all run inside busy WhatsApp groups. Requests get buried, answered late, double-booked, or copied by hand into notes. Oper turns a shared chat message into a structured request, routes it to providers who match its area and schedule, and tracks it from open to done. It is open to everyone under the same rules, with trust built from verified phone numbers, completed jobs, and community endorsement.

Catatan konsistensi dengan abstrak preliminary: abstrak menyebut "students", "one campus", dan "posting requires a campus email". Di proposal, jelaskan **evolusi** ini dalam 2–3 kalimat. Inti proyeknya tetap sama (intake pesan WA → data terstruktur, pencarian bahasa bebas, permintaan yang memberi tahu penyedia yang cocok, kontak atas persetujuan). Yang berubah: cakupan pengguna diperluas ke warga dan usaha kecil di lingkungan yang sama, dan gerbang email kampus diganti verifikasi nomor + rekam jejak + komunitas supaya tidak menutup penyedia non-mahasiswa.

Pemeriksaan sebelum ekspor:
- [ ] Format sesuai Handbook (font, spasi, margin 2,5 cm), ≤ 10 halaman isi
- [ ] Setiap klaim di bagian Problem punya sumber (sitasi atau data A1–A3)
- [ ] Tidak ada angka yang belum diukur
- [ ] Label ✅/🧪/🗓 sama dengan UI dan video
- [ ] Angka di proposal = angka di video
- [ ] Evolusi dari abstrak preliminary dijelaskan (lihat catatan konsistensi di atas)
- [ ] Tidak ada kalimat yang disalin dari dokumen ZonaUang; angka sekunder dikutip dari sumber primer (A6)

---

## E. Video

**PIC:** *(isi)* · **Tenggat rekam:** 30 Nov 15.00–17.00 · **Tenggat edit:** 30 Nov 18.00

Ketentuan: ≤ 2 menit (target 115 dtk), ≥ 1080p, audio jelas, narasi/subtitle bahasa Inggris, memperkenalkan tim, masalah dan solusi, user flow/prototipe, serta yang sudah selesai vs belum.

| Detik | Visual | Narasi |
|---|---|---|
| 0–10 | 4 anggota + nama, logo Oper, "Case 2" | "We're Gedagedigedagedahack. Oper is our project for Case 2: making everyday services easier to access and manage." |
| 10–30 | Chat WA kos/lingkungan ramai (blur), angka A1/A3 muncul bertahap | "Around ITB, errands, rides, moving help, laundry and small repairs are offered by students, residents and small shops, and all of it runs on WhatsApp. In the last 30 days we counted [N] requests in [k] groups: [X]% got no public reply, and the median wait was [Y] minutes. Providers we interviewed copy orders by hand." |
| 30–40 | Diagram: request → structured → routed → tracked | "Oper adds the missing service layer on top of WhatsApp: it structures requests, routes them to matching providers, and tracks them until they're done. Anyone can offer a service under the same rules." |
| 40–85 | **Demo nyata dua layar**: HP peminta menulis permintaan → kartu rapi dengan "Not stated" → antrian penyedia di laptop menerima notifikasi → tawaran → peminta melihat badge & rekam jejak → terima → WhatsApp prefilled → status "Done" | Narasi singkat per langkah |
| 85–90 | Ruang komunitas → "Copy today's digest" → tempel ke grup WA *(beri label 🗓/🧪 jika belum jalan)* | "Community coordinators can bring open requests back to their WhatsApp group." |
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
