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
| 30 Nov 10.00 | Survei ditutup, alur cari → Tanya AI → bandingkan → chat → penawaran → selesai jalan |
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
- [ ] Rekrut juga **1 koordinator** (pengelola kos, pengurus RW, atau admin grup lingkungan). Tanyakan: seberapa sering penghuni/warga bertanya "ada yang tahu tukang/laundry/angkut?", bagaimana ia menjawab, dan maukah ia membagikan link Oper ke penghuni/warga.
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
  10. *(Tunjukkan prototipe/mockup 1 menit.)* Apa yang paling berguna? Apa yang membuatmu tidak mau pakai? Maukah kamu membalas pertanyaan pelanggan lewat chat di Oper, bukan hanya WA? Apakah verifikasi nomor lewat SMS terasa wajar?
  10b. Kalau kamu cukup menceritakan jasamu dengan bahasa sendiri lalu profilnya terisi otomatis, apa yang harus ada di profil itu supaya orang mau menghubungimu?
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
  9. Kalau ada aplikasi yang menampilkan jasa di sekitarmu, bisa ditanya dengan bahasa sendiri ("laundry antar jemput paling murah dekat sini?") dan dibantu AI membandingkan, lalu langsung chat penyedianya, seberapa mungkin kamu pakai? (1–5)
  9b. Kapan kamu mau dibantu AI saat mencari jasa? (selalu / hanya kalau bingung memilih / tidak mau)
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

**Uji akurasi AI**
- [ ] `pnpm eval:assistant`: 20 pertanyaan golden atas seed tetap. Catat % jawaban yang semua angkanya ada di sumber, % paragraf berkutipan, jumlah jawaban `flagged` oleh guard
- [ ] `pnpm eval:query`: 40 kueri → akurasi chip filter (AI vs fallback)
- [ ] `pnpm eval:draft`: 20 deskripsi jasa → akurasi paket/tarif, area, jadwal, **jumlah halusinasi**

**Uji temukan & bandingkan (sesi terkontrol)**
- [ ] n = 5 peserta, dataset jasa yang sama disajikan dua cara: (a) tumpukan screenshot postingan grup WA/X, (b) Oper
- [ ] Tugas: "temukan 3 laundry antar-jemput di Sekeloa dan sebutkan tarif + jadwalnya", urutan kondisi diacak
- [ ] Ukur waktu, keberhasilan, dan apakah peserta membuka Tanya AI (dan apakah membantu, skala 1–5)
- [ ] Catat sebagai "sesi terkontrol" dan tulis n-nya

**Uji chat → selesai (simulasi)**
- [ ] 3 peminta + 2 penyedia (idealnya 1 penyedia bukan mahasiswa dari A2)
- [ ] Ukur: waktu pesan sampai di perangkat lawan, alur kartu kebutuhan → penawaran → terima → selesai berjalan tanpa bantuan

### B2. Uji lapangan (7–15 Des)
**PIC:** *(isi)*

- [ ] Rekrut 15 peminta (mahasiswa dan warga) + 6 penyedia (dari A2, ≥ 3 bukan mahasiswa)
- [ ] Protokol peminta: 3 tugas (cari laundry/servis, cari tebengan/jastip, kebutuhan yang belum ada → posting Butuh). Bandingkan **grup WA + X vs Oper**, urutan diacak. Ukur finding success, time to shortlist 3, pemakaian & nilai Tanya AI.
- [ ] Protokol penyedia: verifikasi nomor, buat 1 jasa dengan bantuan AI (catat waktu) dan 1 dengan form manual, balas chat & kirim penawaran untuk 3 permintaan nyata/simulasi
- [ ] SUS terpisah untuk peminta dan penyedia; bandingkan SUS penyedia mahasiswa vs bukan (hanya di analisis riset)
- [ ] Ambil data dari `v_search_funnel`, `v_reply_time`, `v_ai_usage` + `events`
- [ ] Analisis: finding success, time to shortlist 3, AI helpfulness & usage, time to first reply, waktu terbit jasa, SUS
- [ ] Catat 3 isu teratas → masuk tugas Final Day #2
- [ ] Tulis laporan singkat (1 halaman) untuk README dan deck

---

## C. Kode prototipe

Item **wajib jalan sebelum rekam video (30 Nov 15.00)** ditandai ★. Detail teknis ada di [ARCHITECTURE.md](ARCHITECTURE.md).

| # | Item | Peran | Est. | Tenggat |
|---|---|---|---|---|
| ★ C1 | Init monorepo Next.js 16 + Tailwind v4 + OpenAI SDK (workspaces `oper-fe`/`oper-be`/`oper-agent`), deploy Vercel (link publik) | B | 2 j | 29 Nov 14.00 |
| ★ C2 | Migrasi `0001_init.sql` (profiles tanpa kolom status, services, service_packages, conversations, messages, quotes, jobs, feedback, needs, ai_threads, notifications, events) + trigger quote→job & status + RLS | B | 3,5 j | 29 Nov 18.00 |
| ★ C3 | `lib/domain/*` (kategori, area + tetangga, jadwal "buka sekarang") + `lib/privacy/redact.ts` + uji unit | A + B | 1,5 j | 29 Nov 16.00 |
| ★ C4 | Seed: 25 penyedia campuran, 40 jasa dengan paket & jadwal di 8 area, beberapa field sengaja kosong; `phone_verified_at` akun demo (🧪) | B | 1,5 j | 29 Nov 20.00 |
| ★ C5 | `search_services` RPC + `/api/search` + `parseQuery` (AI, cache) + fallback regex/kamus | A + B | 3 j | 29 Nov 23.00 |
| ★ C6 | Beranda + halaman hasil + chip filter + kartu jasa + profil jasa `/s/[id]` | C | 4 j | 30 Nov 03.00 |
| ★ C7 | Chat realtime: daftar percakapan, percakapan, kirim/terima, belum dibaca | D | 3,5 j | 30 Nov 03.00 |
| ★ C8 | Kartu kebutuhan (+ "Rapikan jadi kartu") → kartu penawaran → terima → pekerjaan → selesai → konfirmasi | D + B | 3 j | 30 Nov 07.00 |
| ★ C9 | **Tanya AI**: `/api/assistant` (streamText + tools + penomoran sumber) + panel + kutipan yang menyorot kartu + guard angka | A + C | 4 j | 30 Nov 08.00 |
| ★ C10 | Bandingkan: tray + tabel + ringkasan AI | C + A | 2 j | 30 Nov 09.00 |
| ★ C11a | Tawarkan jasa: cerita bebas → `draftService` → review → terbit (+ form manual) | D + A | 2,5 j | 30 Nov 10.00 |
| ★ C12 | Komponen label status ✅/🧪/🗓 + halaman "Status fitur" | C | 0,5 j | 30 Nov 10.00 |
| C11 | Hitung biaya OpenAI (parse/Tanya AI/draf) per 1.000 sesi dari log token + biaya OTP SMS per 100 penyedia, tulis di ARCHITECTURE §2 | A | 0,5 j | 30 Nov 12.00 |
| C13 | Golden set + `pnpm eval:assistant`, `eval:query`, `eval:draft` (B1) | A | 2 j | 30 Nov 11.00 |
| ★ C14 | **Papan Butuh**: posting (`needCard` + form manual) → `need_board` di tab Sekitar → `match_need` + notifikasi → "Tawarkan bantuan" → percakapan dengan kartu kebutuhan → label "Sudah dapat bantuan" | D + B + A | 3,5 j | 30 Nov 12.00 |
| ★ C14b | PWA: manifest lengkap + ikon/maskable + Serwist shell cache + tombol "Pasang Oper" + safe-area + layout desktop dua kolom; Lighthouse installable lolos, uji install Android & iPhone | C | 2 j | 30 Nov 12.00 |
| C15 | Linimasa penyedia di tab Sekitar + ikuti + notifikasi "buka slot" | C + B | 4 j | M2 |
| C16 | Butuh lengkap: `/b/[slug]` + OG + kedaluwarsa + cocok balik + batas anti-spam | D + B | 2,5 j | M2 |
| C27 | Ulasan dua arah + ulasan singkat publik + portofolio | C + B | 3 j | M2 |
| C28 | Panel admin `/admin` (laporan, jeda, blokir, statistik) | B + D | 3 j | M2 |
| C29 | PWA lanjutan: offline baca chat/jasa terakhir, antrian pesan offline, app badge, Web Share | C + D | 2,5 j | M2 |
| C17 | Tanya AI lanjutan: tombol aksi, "Tanya tentang jasa ini", riwayat thread, kuota harian | A + C | 3 j | M2 |
| C18 | Chat lanjutan: foto, balasan cepat, blokir/lapor, peringatan transfer, "Lanjut di WhatsApp" | D + B | 3,5 j | M2 |
| C19 | Web Push + email pengingat pesan belum dibaca | B | 2,5 j | M2 |
| C20 | Moderasi + rate limit + batas akun baru + panduan keamanan | B + D | 2 j | M2 |
| C21 | `0003_metrics.sql` view metrik | B | 1 j | M2 |
| C22 | E2E `find-chat-done.spec.ts` | A | 1,5 j | M2 |
| C23 | Pencarian hybrid pgvector + `embed-services.ts` | A + B | 3 j | M2 |
| C24 | Verifikasi nomor HP: Twilio Verify di route handler, `/verify-phone`, isi `phone_verified_at` di Neon | B + C | 2,5 j | M2 |
| C25 | Dasbor penyedia (dilihat, chat masuk, Butuh cocok, selesai, waktu balas, perkiraan pendapatan) | B + D | 2 j | Final Day |
| C26 | Unduh & hapus data saya (`/me`) | B | 1,5 j | M2 |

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
| Proposed Solution | 2 | Nilai yang ditawarkan; pemetaan masalah → *easier access / faster responses / fewer errors*; user journey temukan → Tanya AI → bandingkan → chat → selesai; **kenapa AI opsional, bukan default** (hasil tidak menunggu AI, AI selalu berkutipan); state machine pekerjaan; **model kepercayaan terbuka untuk semua**; scope (prototipe / Final Day / nanti); fitur pembeda | *(isi)* | [ ] |
| Technical Design | 2 | Diagram arsitektur; tabel kebutuhan → keputusan → alternatif ditolak; skema data inti; desain Tanya AI (tools, penomoran sumber, guard angka) + fallback; chat realtime + RLS; tabel data & privasi (UU PDP, isi chat tidak ke AI); dependensi + biaya | *(isi)* | [ ] |
| Development Plan | 1,5 | Milestone bertanggal; progres aktual dengan label ✅/🧪/🗓 + screenshot + link; kontribusi per anggota; daftar tugas Final Day bernomor + estimasi jam | *(isi)* | [ ] |
| Validation and Impact | 1,5 | Hasil uji awal (B1) dengan n; rencana uji lapangan (B2) + metrik; risiko & mitigasi; privasi; keberlanjutan (mitra pilot, biaya, musim puncak, replikasi) | *(isi)* | [ ] |
| References and Declaration | (di luar 10 hal) | Sitasi [1]–[7] + sumber data primer; pengungkapan sumber pihak ketiga dan bantuan AI yang material; **catatan bahwa Oper v3 terinspirasi konsep ZonaUang (2025), *Project Plan* mata kuliah WI2022 yang ikut disusun dua anggota (tanpa kode/desain UI); daftar yang diambil dan tidak diambil ada di [PRD §13](PRD.md#13-referensi); pola UI "hasil + panel AI berkutipan" terinspirasi alphaXiv**; deklarasi orisinalitas bertanda tangan | *(isi)* | [ ] |

Kalimat posisi (dipakai konsisten di proposal, video, README):
> *Oper: Find Everyday Services Around You, Compare Them with an AI Assistant, and Chat with the Provider.* Around ITB, errands, rides, moving help, laundry, repairs and tutoring are offered by students, residents and small businesses, but information about them is scattered across WhatsApp groups, stories and X accounts. People don't know who is nearby, what it costs, or whom to trust. Oper is a searchable local service directory: plain-language search with editable filters, an optional AI assistant that compares options and always cites the service cards it used, and in-app chat where needs, quotes and completed jobs are recorded. It is open to everyone under the same rules, with trust built from verified phone numbers and completed jobs.

Catatan konsistensi dengan abstrak preliminary: abstrak menyebut "students", "one campus", "campus email", barang preloved, dan intake dari pesan WhatsApp. Di proposal, jelaskan **evolusi** ini dalam 3–4 kalimat. Yang tetap: masalah inti (info jasa tersebar di chat, tidak bisa dicari dan dibandingkan), pencarian bahasa bebas yang diubah AI jadi filter, perbandingan berdampingan, "Butuh" yang mengabari penyedia saat tidak ada hasil, dan kontak yang tidak diumbar. Yang berubah, beserta alasannya: (1) fokus ke jasa, barang bekas dikeluarkan; (2) pengguna diperluas ke warga dan usaha kecil, gerbang email kampus diganti verifikasi nomor + rekam jejak; (3) intake dari WhatsApp tidak lagi jadi alur inti karena share/paste sulit dibiasakan, diganti onboarding penyedia dibantu AI; (4) ditambah asisten AI berkutipan dan chat in-app.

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
| 0–10 | 4 anggota + nama, logo Oper, "Case 2" | "We're Gedagedigedagedahack. Oper is our project for Case 2: making everyday services easier to find and use." |
| 10–28 | Postingan grup WA/X "ada yang tau laundry/tukang deket sini?" (blur), angka A1/A3 muncul bertahap | "Around ITB, errands, rides, laundry and repairs are offered by students, residents and small shops, but you only find them by asking around. In the last 30 days we counted [N] 'does anyone know…' posts in [k] groups; [X]% of people we surveyed check more than two places." |
| 28–38 | Diagram: find → ask AI → compare → chat → done | "Oper is a searchable directory of services near you, with an optional AI assistant and in-app chat. Anyone can offer a service under the same rules." |
| 38–65 | **Demo**: Beranda jasa sekitar → ketik kueri → chip filter → "Ask AI" → jawaban streaming dengan [1][2] → klik [2] menyorot kartu → Bandingkan 3 | "Results appear instantly. When you're unsure, ask the assistant. It only uses listed data and cites every claim." |
| 65–80 | **Demo dua layar**: Chat → kartu kebutuhan → laptop penyedia menerima realtime → kartu penawaran → terima → Selesai → konfirmasi | "Needs, quotes and completed jobs are recorded in one place." |
| 80–90 | Papan Butuh: HP (PWA terinstal) posting "need moving help Saturday, fee 100k" → muncul di tab Nearby penyedia → "Offer help" | "Or just post what you need, and nearby providers come to you. It works in any browser and installs like an app." |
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
