---
title: "Oper: Layanan Jasa Harian Sekitar Kampus, dari Cari sampai Selesai"
version: "1.0"
updated: "2026-12-12"
tags: [everyday-services, two-sided, needs-board, offers, payment, reviews, stack-2026, case-2]
summary: "Cari jasa harian di sekitar ITB Ganesha, bandingkan penawaran yang setara, sepakati, bayar, dan tutup dengan review. Untuk peminta dan penyedia kecil."
---

# PRD Oper 1.0

| | |
|---|---|
| **Produk** | Oper: jasa harian sekitar kampus, dari cari sampai selesai |
| **Untuk** | Mahasiswa dan warga sekitar ITB Ganesha (peminta), serta penyedia jasa kecil (laundry, angkut, servis, les, jastip, tebengan, print, tukang, jahit, bersih-bersih) |
| **Alur inti** | Cari atau posting kebutuhan → bandingkan penawaran → sepakati → bayar → kerjakan → konfirmasi → review |
| **Prinsip** | AI merapikan teks dan menyusun perbandingan; aturan di server menjaga uang, status, dan kontak; orang yang memutuskan |
| **Versi** | 1.0, 12 Des 2026, target submit Final 18 Des 2026 |

Dokumen ini adalah spesifikasi produk Oper untuk **Final STACK 2026** (GDGoC ITB, Case 2 *Stronger Communities and
Everyday Services*). Pembaca: tim Gedagedigedagedahack dan siapa pun yang menulis deck, README, atau naskah demo. Isinya
adalah **produk yang ada sekarang ditambah semua yang dikejar sampai submit 18 Des 2026**. Arsitektur dan alur yang sudah
berjalan dijelaskan di [ARCHITECTURE.md](ARCHITECTURE.md) dan [FLOWS.md](FLOWS.md).

**Cara membaca label:**

- **[J]:** sudah jalan di repo (`develop`, dicek 12 Des 2026) atau di operin.vercel.app. Boleh didemokan dan diklaim.
- **[J🧪]:** sudah ada di app, tapi lawan bicaranya atau datanya disimulasikan. Wajib diberi label simulasi di app, README, dan deck.
- **Bangun:** dikerjakan 12–18 Des 2026. ID tiket di sampingnya (daftar di [Tiket](#tiket)). Kalau tiketnya belum selesai, jangan disajikan sebagai fitur jadi.
- **Rencana:** setelah lomba. Boleh disebut di *Next Steps*, tidak boleh didemokan.
- **[G]:** dari materi resmi STACK (Handbook, Technical Meeting Final).
- **[D]:** data primer tim (survei, wawancara, uji). Sebutkan n.
- **[S]:** sumber sekunder dengan tautan. Sebutkan sumbernya.
- **[A]:** asumsi tim. Jangan disajikan sebagai fakta.
- **[?]:** belum diverifikasi. Jangan masuk deck sebelum dicek.

**Tenggat:** submit repo + deck (+ link deploy) **Jum 18 Des 2026, 23.59 WIB** [G]. Target internal **21.00**.
Pitching offline **Sab 19 Des 2026**, Auditorium IPTEKS CC Timur ITB, 10 menit presentasi + demo, 10 menit Q&A, bahasa Inggris [G].

---

## Perubahan dari versi semifinal

Skor semifinal **89,4/100** (Problem 4 · Solution 5 · Technical 4,5 · Execution 4,5 · Communication 4,2) [G].

| Aspek | Semifinal (30 Nov) | Final (target 18 Des) | Pemicu |
|---|---|---|---|
| Data | `localStorage`, satu browser | **Neon Postgres bersama**, dua akun di dua perangkat bertransaksi nyata | Juri 1, proposal (*production integration path*) |
| Lawan bicara | Penyedia dan peminta disimulasikan | Akun nyata saling membalas. Penyedia seed tanpa akun tetap disimulasikan, berlabel | Functionality 30% [G] |
| Terima penawaran | Ubah state lokal | **Transaksi atomik**, dijaga unique index, dengan tes concurrency | Juri 1: "dua approval bersamaan bisa bikin dua job?" |
| Kontak | Tidak pernah ditampilkan | **Terbuka di kedua akun saat job disepakati**, ada kartu "kontak dibuka pukul …" | Juri 1: "kapan kontak mulai kelihatan?" |
| Sisi penyedia | Hanya lewat papan Sekitar; macet di "menunggu konfirmasi" | **Inbox masuk, terima/tolak pesanan, dasbor pekerjaan, kelola layanan, dibayar, balas review** | Juri 2: sisi provider belum tervalidasi |
| Bandingkan | Agen merangkum balasan simulasi | **Laporan Perbandingan**: hanya penawaran setara yang diberi peringkat, yang belum disebut ditandai | Survei: harga, ketersediaan, jarak [D] |
| Pembayaran | Di luar Oper | **Bayar langsung (dicatat)** + **bayar lewat Oper dengan dana ditahan (sandbox)** | Keputusan tim 12 Des |
| Review | Terpenuhi?/rekomendasi? di state lokal | ★1–5 + tag + komentar, balasan penyedia, masuk profil dan ranking | Trust dari job terkonfirmasi (proposal) |
| Bukti mutu | Tidak ada tes | Vitest + CI, skenario 10 kategori, eval agen, halaman status & eval | Technical Quality 15%, Validation 10% [G] |
| Validasi | Rencana | **Uji provider (≥5) dan peminta (target 15)** dengan hasil apa adanya | Juri 2 |
| Setelah sepakat | Chat berhenti di "Disepakati"; tidak jelas sudah bayar atau belum, kapan selesai | **Panel pekerjaan di atas chat**: langkah Disepakati → Dibayar → Dikerjakan → Selesai → Dikonfirmasi, satu tombol aksi berikutnya untuk pihak yang berhak | Uji internal 13 Des (Bimo) |
| Kepercayaan sebelum menerima | Hanya angka "n selesai" | **Profil penyedia**: galeri hasil kerja ala Instagram, riwayat job terkonfirmasi, rating + ulasan; bisa dibuka dari kartu penawaran | Uji internal 13 Des (Bimo) |
| Cara mencari | Agen Cari jadi pintu utama | **Telusuri manual jadi default** (kata kunci + filter kategori, area, harga, buka, antar-jemput, urutan). Agen Cari jadi bantuan tambahan | Uji internal 13 Des (Bimo) |

**Scope kategori tidak dipersempit.** Kebutuhan mahasiswa memang acak, jadi semua kategori di database tetap tersedia
dan bisa didemokan. Kritik Juri 2 ("everyday services terlalu lebar") dijawab di cerita: Oper menyelesaikan **satu pola
yang sama di semua kategori**, dengan batas **wilayah** pilot (sekitar ITB Ganesha), bukan batas kategori.

---

## Idea

Kebutuhan jasa mahasiswa dan warga sekitar kampus datang acak: cucian menumpuk hari ini, laptop mati besok, pindah kos di
akhir semester, butuh tebengan ke Jatinangor minggu depan. Setiap kali, polanya sama:

1. **Bertanya di banyak tempat.** Grup WA angkatan, grup kos, story, X, tanya teman.
2. **Jawaban tidak bisa dibandingkan.** Satu menyebut harga per kg, satu "tergantung", satu tidak menyebut biaya jemput, satu baru bisa besok.
3. **Kesepakatan tidak tercatat.** Harga dan jadwal tenggelam di chat; kalau ada masalah, tidak ada catatan yang bisa ditunjuk.
4. **Penyedia kecil tidak terlihat.** Laundry rumahan, tukang servis mahasiswa, jasa angkut pikap tidak muncul di Google Maps, dan menjawab pertanyaan yang sama berulang-ulang.

**Oper** menutup pola itu dari awal sampai akhir:

1. **Cari** dengan bahasa sehari-hari ("laundry antar jemput Sekeloa di bawah 8 ribu/kg"). Hasil di peta dan kartu, dengan rekomendasi yang setiap angkanya menunjuk ke kartu sumber.
2. **Tanya beberapa penyedia sekaligus** (≤3), atau **posting kebutuhan** di papan Sekitar supaya penyedia yang datang.
3. **Laporan Perbandingan** menyusun balasan menjadi tabel setara: total, termasuk apa, kapan paling cepat. Yang tidak disebut tetap "belum disebut", tidak ditebak.
4. **Sepakati satu penawaran.** Penerimaan atomik, penyedia lain diberi tahu dengan sopan, kontak kedua pihak terbuka.
5. **Bayar** langsung ke penyedia (dicatat), atau lewat Oper dengan dana ditahan sampai pekerjaan dikonfirmasi (sandbox).
6. **Kerjakan dan pantau** status: disepakati, dikerjakan, (dalam perjalanan), selesai.
7. **Konfirmasi dan review.** Dana dilepas, rating masuk profil, dan job terkonfirmasi menjadi sinyal kepercayaan di pencarian berikutnya.

Dari sisi penyedia: **buat profil dari cerita bebas → terima permintaan dari direktori dan papan Sekitar → kirim
penawaran terstruktur → kerjakan → dibayar → balas review → lihat pekerjaan dan pendapatan di dasbor.**

> **"Random needs, one reliable flow."**

**Kalimat inti untuk pitch:** *"Students' needs are random: a laundry pickup today, a laptop fix tomorrow, a mover at the
end of term. But the pain is always the same: ask in five groups, get five answers you can't compare, and nothing is
recorded. Oper turns that into one flow, from search to a signed-off, paid and reviewed job, for any service around ITB
Ganesha."*

**Tagline:** *"From 'anyone know a…?' to a job done."*

Tiga masalah yang dijawab, dipetakan ke hasil Case 2 [G]:

| Masalah | Hasil Case 2 | Jawaban Oper |
|---|---|---|
| Penyedia tersebar, peminta tidak tahu harus ke siapa | *Easier access* | Direktori + pencarian bahasa sehari-hari + papan Sekitar |
| Jawaban tidak seragam, sulit dibandingkan, harus bertanya ulang | *Faster responses* | Tanya ≤3 sekaligus + Laporan Perbandingan |
| Kesepakatan dan pembayaran tidak tercatat, rawan salah paham | *Fewer errors* | Kartu penawaran, penerimaan atomik, status job, catatan pembayaran, review |

### Masukan uji internal 13 Des 2026

Dari uji coba alur oleh tim (Bimo) [D, n=1, internal]:

1. **Setelah penyedia setuju, kelanjutannya tidak terlihat.** Tidak ada konfirmasi sudah bayar atau belum, dan menandai pekerjaan selesai kurang menonjol. → Panel pekerjaan (M8, M10) dengan langkah pembayaran eksplisit dan tombol aksi berikutnya yang besar.
2. **Jasa seperti ini berbasis kepercayaan.** Sebelum menerima, peminta ingin melihat riwayat dan profil orangnya, idealnya halaman seperti Instagram yang menampilkan foto hasil kerja. → M16 Profil penyedia.
3. **Pencarian terlalu didorong ke perbandingan oleh agen.** Agen sebaiknya layanan tambahan; cari manual tetap perlu. → M3: Telusuri manual sebagai default, Agen Cari sebagai mode kedua.

### Batas demo

- **Wilayah:** sekitar ITB Ganesha (Ganesha/Tamansari, Dago, Cisitu/Lebak Gede, Sekeloa, Tubagus Ismail, Pelesiran, Cigadung), dengan Jatinangor sebagai area perluasan [J].
- **Kategori:** semua 10 kategori di database [J]. Setiap kategori lolos skenario end-to-end otomatis (DA-05).
- **Penyedia:** 15 penyedia contoh dan 24 layanan seed [J], ditambah penyedia nyata yang setuju dipublikasikan (DA-06). Penyedia seed tanpa akun membalas lewat simulasi berlabel 🧪.
- **Dua akun nyata di panggung:** peminta (HP) dan penyedia (laptop). Keduanya akun demo milik tim.
- **Pembayaran:** bayar langsung dicatat apa adanya; bayar lewat Oper memakai **sandbox** payment gateway. Tidak ada uang sungguhan yang berpindah.
- **Lokasi penyedia:** perkiraan area, bukan alamat persis. Pergerakan di halaman pesanan tetap simulasi [J🧪].
- **AI:** opsional. Mesin aturan menjalankan semua fitur tanpa kunci API [J].

---

## Urgensi Masalah

### 1. Bukti dari pengguna

Survei tim, **n = 47** responden [D] (proposal semifinal):

| Temuan | Angka |
|---|---|
| Saat butuh bantuan, biasanya bertanya ke kenalan | 20 (42,6%) |
| Mencari online | 16 (34,0%) |
| Kanal pencarian paling sering dipilih | Grup pesan (31 pilihan) |
| Kriteria pembanding utama | Harga (34), ketersediaan (30), jarak (28) |

Ketiga kriteria pembanding itu menjadi kolom utama di kartu layanan dan Laporan Perbandingan.

**Bangun (DA-06):** wawancara + uji tugas dengan ≥5 penyedia nyata dari ≥3 kategori. Yang diukur: cara mereka menerima
pesanan sekarang, berapa pertanyaan berulang per minggu, waktu membuat profil dengan draf AI, dan kesediaan ikut pilot.

### 2. Bukti sekunder

- Studi Universitas Esa Unggul: promosi lewat media sosial pribadi berjangkauan terbatas, mahasiswa lain sulit menemukan [S].
- Studi Universitas Negeri Padang: 17 dari 21 mahasiswa yang diwawancarai menjual barang sebelum pulang, sementara mahasiswa baru tidak tahu ada yang dijual murah [S].
- APJII 2024: 221,6 juta pengguna internet, penetrasi 79,5% [S]. Kanalnya ada; yang tidak ada adalah lapisan yang membuat tawaran bisa dicari dan dibandingkan.
- ITB 2025: 27.229 mahasiswa aktif [S]. Ini konteks rekrutmen, bukan ukuran pasar.

### 3. Alternatif yang ada

| Alternatif | Kelebihan nyata | Yang tidak ada |
|---|---|---|
| Grup WA / X / story | Semua orang sudah di sana, cepat | Pencarian, perbandingan, catatan kesepakatan |
| Google Maps | Lokasi dan ulasan usaha formal | Penyedia informal/keliling, posting kebutuhan |
| Sejasa dan aplikasi per kategori | Pemesanan rapi | Jasa kecil antartetangga, tawar langsung, lintas kategori |
| Marketplace kampus (tugas akhir, GitHub) | Khusus mahasiswa | Warga dan UMKM sekitar, alur jasa (fokusnya jual-beli barang) |
| **Oper** | Dua jalur (cari + posting), penawaran terstruktur, kesepakatan + bayar + review dalam satu alur | Belum punya kepadatan penyedia (risiko cold start, lihat [Risiko](#risiko)) |

---

## Persona dan Akses

Persona fiktif [A], diturunkan dari survei dan akan diperbarui dari wawancara DA-06. Izin ditegakkan di server
(`oper-be/src/server/access.ts`, Bangun BE-03), bukan hanya disembunyikan di UI.

| Persona | Peran | Pertanyaan utama | Halaman awal | Bisa |
|---|---|---|---|---|
| **Sari**, mahasiswa tingkat 2, kos di Sekeloa | `requester` | Laundry/servis yang bisa hari ini, berapa total, bisa dijemput? | `/beranda` | Cari, tanya ≤3, posting kebutuhan, terima penawaran, bayar, konfirmasi, review |
| **Pak Dedi**, karyawan, tinggal di Cisitu | `requester` | Siapa tukang terdekat yang bisa datang besok pagi? | `/beranda` | Sama dengan Sari (akun tidak harus email kampus) |
| **Bu Yati**, laundry rumahan di Sekeloa | `provider` | Ada pesanan masuk? Siapa yang sudah bayar? | `/provider` | Terbitkan/edit/jeda layanan, balas permintaan, kirim penawaran, terima/tolak pesanan, ubah status job, konfirmasi uang diterima, balas review |
| **Raka**, mahasiswa, servis laptop sambilan | `provider` | Bagaimana orang tahu saya bisa servis laptop? | `/feed` | Sama dengan Bu Yati |
| Admin Oper (tim) | `admin` | Ada laporan masalah atau penyedia yang perlu diverifikasi? | `/admin` (Could) | Beri badge terverifikasi, tangani laporan, reset data demo |
| Publik (belum login) | – | Ada jasa apa di sekitar sini? | `/` | Lihat landing dan profil layanan publik |

Satu akun bisa memakai dua peran (peminta ↔ penyedia) seperti sekarang [J]. Peran aktif menentukan apa yang terlihat,
dan server tetap mengecek kepemilikan setiap data.

### Akun demo

Akun tetap: **Sari** (peminta) dan **Laundry Bu Yati** (penyedia), ditambah satu peminta dan satu penyedia cadangan.
Password sama untuk semua akun demo. Login sekali klik dari `/masuk?demo=…` [J untuk login lokal; Bangun BE-03 untuk akun
server]. Pengalih akun cepat di topbar khusus akun demo (Could, FE-14). Endpoint `POST /api/demo/reset` mengembalikan
data demo ke kondisi awal sebelum naik panggung (BE-18).

### Privasi kontak dan lokasi

| Tahap | Peminta melihat | Penyedia melihat |
|---|---|---|
| Menjelajah / profil layanan | Nama usaha, area perkiraan, tarif, rating. **Tanpa nomor** | – |
| Chat dan penawaran berjalan | Chat in-app. Nomor yang diketik di chat **disamarkan otomatis** | Nama depan peminta, area perkiraan. **Tanpa nomor, tanpa alamat** |
| **Job disepakati** (`agreed` ke atas) | Nomor WA penyedia + tombol wa.me | Nomor WA peminta + titik jemput/alamat yang diisi peminta |
| Job selesai/batal + 7 hari | Kontak disembunyikan lagi; riwayat chat tetap | Sama |

- Pada saat kontak terbuka, **kedua akun** mendapat kartu sistem: *"Kontak dibuka pukul 14.32 karena penawaran disepakati. Hanya kamu dan [nama] yang bisa melihatnya."* (BE-09)
- Nomor disimpan di `users.phone`, tidak pernah dikirim ke browser kecuali lewat aturan di atas. Pengecekan dilakukan di query server.
- Teks yang dikirim ke model AI disamarkan dulu (nomor, email) [J, `redact()` di `oper-be/src/agent/parse.ts`].

---

## Scope

### Pemetaan ke Case 2 [G]

| Yang diminta Case 2 | Di Oper | Komponen |
|---|---|---|
| *Make everyday services easier to access and manage* | Direktori + papan Sekitar + dasbor penyedia | M2, M3, M4, M14 |
| *Communities and small organizations / service providers* | Penyedia kecil sebagai pengguna kelas satu, dengan profil dari cerita bebas | M2, M14 |
| *Real service or operational workflow* | Permintaan → penawaran → kesepakatan → bayar → selesai → review, dengan status dan waktu tercatat | M6, M8, M10, M11 |
| *Fewer errors, faster responses, easier access* | Lihat tabel tiga masalah di [Idea](#idea) | Semua |
| *Appropriate handling of user data* | Aturan pembukaan kontak, penyamaran sebelum AI, akses partisipan saja | M12 |

### Keunikan yang harus terlihat

| Pilar | Artinya | Bukti di demo |
|---|---|---|
| **Two-sided** | Peminta bisa mencari *atau* memposting; penyedia bisa menunggu *atau* menjemput bola | Kebutuhan dari HP muncul di laptop penyedia dalam beberapa detik |
| **Comparable** | Jawaban berantakan menjadi tabel setara | Laporan Perbandingan 3 penyedia, "belum disebut" terlihat |
| **Reliable** | Satu kebutuhan, satu job; kontak terbuka tepat waktu | Klik "Terima" bersamaan di dua perangkat → hanya satu berhasil |
| **Closed-loop** | Selesai berarti dikonfirmasi peminta, dibayar, dan direview | Dana dilepas saat konfirmasi, rating masuk profil |
| **Honest AI** | AI merapikan, aturan memutuskan, user menyetujui | Setiap angka di rekomendasi bisa diklik ke sumbernya; label 🧪 di bagian simulasi |

### Di luar scope (minggu ini)

Negosiasi harga otomatis oleh agen, escrow sungguhan (butuh izin), integrasi WhatsApp Business API, OTP telepon,
pelacakan GPS live, versi kesepakatan untuk pekerjaan tambahan, cek tagihan dari foto, aplikasi native, multi-kampus.

---

## Arsitektur Sistem

### Prinsip

**AI merapikan dan membandingkan, aturan di server menjaga uang, status, dan kontak, orang yang memutuskan.**
Tidak ada model bahasa di jalur yang mengubah status, uang, atau akses kontak. Setiap angka yang ditulis agen dicek
terhadap data sumber [J sebagian, `guard()` di `oper-be/src/agent/rules.ts`; diperluas AG-03].

**Kalimat untuk pitch:** *"The AI writes, the rules decide, and both people sign off."*

| Tahap | Pelaku | Jenis | Keluaran | Tidak boleh |
|---|---|---|---|---|
| Pahami permintaan | Agen / mesin aturan | AI + kode | Filter (kategori, area, harga maks, jemput) | Mengarang kategori/area di luar kamus |
| Cari & urutkan | `oper-be/search` | Kode | Kandidat berurut skor + jarak | Memakai sponsor sebagai faktor peringkat |
| Rekomendasi | Agen Cari | AI + kode | Teks dengan rujukan bernomor | Menulis angka yang tidak ada di sumber |
| Kirim pertanyaan ke ≤3 | Peminta | Manusia | Percakapan per penyedia | Mengirim tanpa persetujuan peminta; mengirim budget maks |
| Baca balasan | Agen ekstraksi | AI + kode | Penawaran terstruktur + "belum disebut" | Mengisi field yang tidak disebut penyedia |
| Bandingkan | Kode | Kode | Tabel setara + preset urutan | Memberi peringkat pada penawaran yang belum lengkap |
| Sepakati | Peminta | Manusia | Job `agreed` (transaksi atomik) | Dua job untuk satu kebutuhan/penawaran |
| Buka kontak | Server | Kode | Nomor terlihat di kedua akun | Membuka sebelum `agreed` |
| Bayar | Peminta / gateway | Manusia + kode | Status pembayaran | Melepas dana tanpa konfirmasi atau batas waktu |
| Kerjakan | Penyedia | Manusia | Status `in_progress` → `done` | Transisi oleh pihak yang tidak berhak |
| Konfirmasi & review | Peminta | Manusia | `confirmed` + review | Review tanpa job terkonfirmasi |
| Kepercayaan | Kode | Kode | Skor trust dari job terkonfirmasi | Menghitung job yang belum dikonfirmasi |

### Alur

```
PEMINTA (HP)                                         PENYEDIA (laptop)
/search  "laundry antar jemput Sekeloa < 8rb/kg"
  │ POST /api/search (agen atau aturan) → filter
  │ GET  /api/services?… (DB) → kartu + peta + rekomendasi bernomor (/api/agent)
  ├─ Tanya ≤3 (setuju dulu) ───────────────┐
  └─ Posting kebutuhan (/api/needs) ───────┤
                                           ▼
                              conversations + messages (Neon)
                                           │  polling 2–3 dtk (SWR)
                                           ▼
                                     /provider  Inbox "Masuk"  ── Tawarkan bantuan / balas
                                           │  kartu penawaran (quotes)
  Laporan Perbandingan  ◀──────────────────┘
  Terima ── POST /api/quotes/:id/accept ── transaksi atomik ──► job AGREED + kontak terbuka (kedua akun)
  Bayar ─── langsung (dicatat) │ lewat Oper (sandbox, dana DITAHAN) ──► webhook ──► payment HELD
                                                     Mulai ─► (Dalam perjalanan) ─► Selesai
  Konfirmasi ─────────────────────────────────────────► job CONFIRMED, dana DILEPAS (atau otomatis 48 jam)
  Review ★ + tag + komentar ──────────────────────────► Balas review; trust & ranking diperbarui
  (Ada masalah → Laporkan → job DISPUTED, dana tetap ditahan, admin menangani)
```

### Keputusan desain kunci

| Keputusan | Alasan |
|---|---|
| Satu deploy Next.js di Vercel (UI + route handler) | Sudah jalan [J]; tim kecil; tidak ada server terpisah untuk dirawat |
| **Neon Postgres** (serverless) | Relasi kuat antar users, services, needs, quotes, jobs, payments; transaksi + unique index untuk penerimaan atomik; free tier cukup; sudah ditulis di proposal |
| **Auth.js** dengan credentials/magic link | Sesuai proposal; sesi di server sehingga semua route bisa mengecek partisipan |
| **Polling 2–3 detik (SWR)**, bukan WebSocket | Vercel serverless tidak cocok untuk koneksi panjang; jeda 2 detik tidak terasa di chat jasa; mudah dites. Push (Pusher/Ably) bisa ditambah di atasnya |
| Cursor `seq` + id pesan dari client | Pesan tidak dobel saat retry di jaringan kampus yang lemah; urutan pasti |
| Penerimaan atomik dijaga **database** (unique index), bukan kode aplikasi | Tetap benar walau dua function Vercel berjalan bersamaan |
| Pembayaran: status terpisah dari status job | Bayar langsung dan bayar lewat Oper bisa hidup berdampingan; dana ditahan tidak mengubah alur kerja |
| Mesin aturan sebagai jalur default yang lengkap | Demo tetap jalan tanpa kunci API atau saat jaringan venue lambat [J] |
| Penyedia seed tanpa akun dibalas simulasi berlabel | Katalog tetap kaya, tapi alur dua akun tetap nyata dan jujur |

---

## Kemampuan Modul

Status per modul: [J] / [J🧪] / Bangun (tiket) / Rencana. Prioritas tiket: **Must** (P0) · **Should** (P1) · **Could** (P2).

### M1. Akun, peran, dan sesi

- [J] Login lokal, akun demo, daftar, ganti peran peminta ↔ penyedia.
- Bangun **BE-03 (Must):** Auth.js, sesi server, akun demo di DB, `phone` per akun, middleware cek peran dan partisipan.
- Bangun **FE-14 (Could):** pengalih akun demo cepat di topbar.
- Rencana: OTP telepon, verifikasi email kampus opsional.

### M2. Katalog dan profil layanan

- [J] 15 penyedia, 24 layanan, 10 kategori, 8 area; profil dengan paket, tarif mulai, jadwal buka, area layanan, jemput.
- [J] Tawarkan jasa: cerita bebas → draf AI (judul, paket, tarif, area, jadwal) → tinjau → terbit. Kontak disamarkan sebelum ke AI.
- Bangun **BE-04 (Must):** katalog dan layanan di DB; layanan yang diterbitkan penyedia nyata bisa ditemukan semua akun.
- Bangun **FE-10 (Should):** edit layanan, jeda/buka, kuota per hari ("penuh hari ini").
- Bangun **AG-06 (Could):** tempel chat/promosi WA → draf layanan atau draf penawaran.
- Bangun **FE-21 + BE-22 + AG-08 + AG-09:** pendaftaran penyedia 6 langkah di dalam aplikasi (tanpa nomor WA) dan isian layanan yang menjadi knowledge base agen. Lihat [Pendaftaran Penyedia dan Knowledge Base Agen](#pendaftaran-penyedia-dan-knowledge-base-agen).

### M3. Pencarian dan Agen Cari

- Bangun **FE-16 (Must):** `/search` punya dua mode, **Telusuri** (default) dan **Agen Cari**. Telusuri = kata kunci + filter kategori, area, harga maks, buka sekarang, antar-jemput + urutan *Terdekat / Termurah / Rating*, hasil langsung berupa kartu tanpa menunggu agen. Agen tetap satu ketukan, dan query dari beranda (`?q=`) tetap membuka agen.

- [J] Query bahasa sehari-hari → filter (aturan atau OpenAI) → kartu + peta Leaflet → rekomendasi dengan rujukan bernomor ke kartu dan pin.
- [J] Preferensi "Simpan" memengaruhi urutan; jarak perkiraan dari area pengguna atau GPS.
- Bangun **BE-16 (Should):** sinyal kepercayaan dari job terkonfirmasi dan review (lihat [Skor pencarian](#skor-pencarian)).
- Bangun **AG-03 (Should):** validator angka dan rujukan diperluas; klaim tanpa sumber diberi badge "Belum terverifikasi".

### M4. Papan Sekitar (posting kebutuhan)

- [J] Posting kebutuhan: teks bebas → kartu (kategori, area, waktu, durasi, budget) → tinjau → terbit.
- [J🧪] Papan Sekitar dari sisi penyedia, filter "sesuai layananku", "Tawarkan bantuan" → chat.
- Bangun **BE-05 (Must):** kebutuhan di DB, terlihat lintas akun, status `open → answered | expired | closed`.
- Bangun **BE-19 (Could):** badge untuk kebutuhan baru yang cocok dengan kategori/area penyedia; kebutuhan tanpa tawaran >2 jam disarankan ke penyedia cocok berikutnya.

### M5. Chat lintas perangkat

- [J🧪] Chat dengan kartu kebutuhan, kartu penawaran, pesan sistem; lawan bicara simulasi.
- Bangun **BE-06 (Must):** `messages` di DB, `GET /api/conversations/:id/sync?after=<seq>` (pesan baru + snapshot penawaran/job/kontak), `POST …/messages` idempoten, polling SWR 2–3 detik, berhenti saat tab tersembunyi.
- Bangun **FE-03 (Must):** inbox dan unread (`conversation_reads.last_read_seq`), polling 10 detik.

### M6. Penawaran dan penerimaan atomik

- [J🧪] Kartu penawaran: harga, satuan, waktu, catatan; status `sent / accepted / declined / superseded`.
- Bangun **BE-07 (Must):** penawaran nyata dari akun penyedia; penawaran baru dari penyedia yang sama menggantikan yang lama (`superseded`).
- Bangun **BE-08 (Must):** `POST /api/quotes/:id/accept` dengan versi yang dilihat peminta; satu transaksi (lihat [Penerimaan atomik](#penerimaan-atomik)); 409 → pesan "Penawaran ini sudah tidak tersedia" / "Kebutuhan ini sudah disepakati".

### M7. Laporan Perbandingan

- [J🧪] Tanya ≤3 penyedia sekaligus setelah persetujuan; agen merangkum balasan simulasi; pilih satu, yang lain diberi tahu.
- **Kenapa maksimal 3:** (1) setiap pertanyaan adalah pesan ke orang sungguhan, dan penyedia yang terus ditanya tapi jarang dipilih akan berhenti membalas, padahal sisi penyedia adalah risiko terbesar (cold start); (2) tiga kolom masih terbaca berdampingan di layar HP; (3) proposal dan metrik validasi memakai "shortlist 3 penyedia". Kalau peminta ingin menjangkau lebih banyak, jalurnya adalah **posting kebutuhan** di papan Sekitar: tidak ada batas penyedia yang boleh menawar, dan penyedia datang atas kemauan sendiri. Batasnya disimpan sebagai konstanta `MAX_ASK` sehingga bisa diubah ke 5 tanpa mengubah desain.
- Bangun **AG-02 (Should):** cek kelengkapan sebelum kirim (jumlah, waktu, jemput); satu pertanyaan per layar; budget maks tidak pernah dikirim ke penyedia.
- Bangun **AG-01 (Should):** ekstraksi balasan → penawaran terstruktur (`total`, `includes[]`, `earliest`, `terms`, `source_message_id` per field). Field yang tidak disebut = `unknown`.
- Bangun **FE-08 (Should):** tabel berdampingan; peringkat hanya untuk penawaran lengkap dan setara; preset *Termurah / Tercepat / Paling direkomendasikan*; setiap angka bisa diklik ke pesan asli; tombol "Tanyakan yang belum disebut" (satu kali per penyedia, dikirim setelah disetujui).

### M8. Job dan status

- Bangun **FE-17 (Must):** panel pekerjaan menempel di atas chat setelah `agreed`: lima langkah (Disepakati → Dibayar → Dikerjakan → Selesai → Dikonfirmasi), status pembayaran, dan **satu tombol aksi berikutnya** sesuai peran (peminta: Bayar / Konfirmasi & ulas; penyedia: Konfirmasi uang diterima / Mulai / Tandai selesai). Dari pesan sistem saja tidak cukup.

- [J🧪] Status `agreed → in_progress → done` lewat tombol demo; konfirmasi + rekomendasi dari peminta.
- Bangun **BE-10 (Must):** state machine di server dengan aktor yang sah dan timestamp per transisi (lihat [Status job](#status-job)); timeline di halaman chat.
- Bangun **BE-12 (Must):** konfirmasi peminta nyata; otomatis `confirmed` 48 jam setelah `done` jika tidak ada laporan masalah.

### M9. Pesan sekarang (pesanan langsung dari paket)

- [J🧪] Pesanan dibuat, diterima otomatis ±3,5 detik, rute dan pergerakan disimulasikan.
- Bangun **BE-11 (Must):** penyedia **Terima/Tolak** dalam 15 menit; kedaluwarsa otomatis; diterima → job `agreed` (jalur yang sama dengan penawaran). Pergerakan di peta tetap 🧪.

### M10. Pembayaran

- Bangun **BE-13 (Must):** *Bayar langsung*. Peminta menandai "Sudah bayar (tunai/transfer/QRIS penyedia)", penyedia menandai "Uang diterima". Keduanya tercatat di timeline.
- Bangun **BE-14 (Should):** *Bayar lewat Oper* (sandbox Midtrans Snap atau Xendit). Setelah `agreed`, peminta membayar; webhook → `held`; saat `confirmed` (atau otomatis 48 jam) → `released`; batal sebelum mulai → `refunded`. Saldo penyedia ditampilkan "ditahan" dan "dilepas". Setiap perubahan saldo dicatat sebagai baris ledger yang tidak diubah (append-only).
- Bangun **BE-20 (Could):** Laporkan masalah → job `disputed`, dana tetap ditahan, admin menangani.

### M11. Review dan reputasi

- [J] Konfirmasi "terpenuhi?" dan "rekomendasikan?"; publik hanya melihat agregat.
- Bangun **BE-15 (Must):** ★1–5 + tag (*tepat waktu, harga sesuai, ramah, rapi*) + komentar opsional, hanya untuk job `confirmed`, satu per job; penyedia membalas sekali; tampil di profil layanan.
- Bangun **BE-16 (Should):** agregat (rating, % rekomendasi, jumlah job terkonfirmasi) masuk skor pencarian.

### M12. Privasi kontak

- [J] Penyamaran kontak sebelum teks dikirim ke AI.
- Bangun **BE-09 (Must):** aturan pembukaan kontak di [Privasi](#privasi-kontak-dan-lokasi), dicek di server; penyamaran nomor di pesan chat sebelum `agreed`; kartu sistem di kedua akun.

### M13. Rambu keamanan chat

- Bangun **BE-17 (Should):** aturan (bukan AI) yang memberi peringatan pada pesan yang meminta transfer di muka sebelum kesepakatan, mengajak pindah kanal sebelum `agreed`, atau penawaran jauh di atas tarif profil penyedia itu sendiri (>2× tarif mulai). Peringatan muncul untuk penerima, dengan tombol "Laporkan". Teks dari pihak lain diperlakukan sebagai data, tidak pernah sebagai instruksi untuk agen.

### M14. Dasbor dan inbox penyedia

- Bangun **BE-06 + FE-09 (Must / Should):** `/provider` berisi tab **Masuk** (pertanyaan, kebutuhan cocok, pesanan menunggu), **Berjalan** (job `agreed / in_progress / done`), **Selesai** (job `confirmed`, review); ringkasan pendapatan bulan ini (dibayar langsung + dilepas); status buka/tutup.

### M16. Profil penyedia (kepercayaan)

- Bangun **FE-18 (Should):** `/p/[id]` berisi ringkasan (rating, job terkonfirmasi, % rekomendasi, waktu balas, bergabung), **galeri hasil kerja** grid 3 kolom ala Instagram, tab **Ulasan** dan **Layanan**. Dibuka dari kartu penawaran ("Lihat profil & ulasan"), kepala chat, dan halaman layanan.
- Galeri seed memakai foto contoh dari Unsplash 🧪 (ditautkan langsung, per kategori); penyedia nyata mengunggah foto sendiri (BE: `portfolio(id, provider_id, image_url, caption, job_id?)`, Rencana unggah setelah lomba jika waktu habis).
- Ulasan hanya dari job `confirmed` (BE-15); ulasan seed diberi label contoh.

### M17. Agenda: tugas & jadwal penyedia, rencana peminta

- Bangun **FE-19 (Should):** `/agenda` di navigasi utama, isinya mengikuti peran.
  - **Penyedia:** tab **Tugas** (kirim penawaran, konfirmasi uang diterima, mulai kerjakan, tandai selesai, menunggu konfirmasi), **Jadwal** (strip 7 hari + jam buka dari layanan + pekerjaan yang waktunya dibaca dari kartu penawaran, mis. "Besok 08.30"), **Log** (riwayat chat masuk, penawaran, pembayaran, selesai, ulasan). Ringkasan pendapatan bulan ini, jumlah selesai, rating. Pesanan contoh 🧪 mengisi jadwal kosong.
  - **Peminta:** **Rencana**: catat kebutuhan dengan tanggal, jam, budget, catatan, bisa berulang tiap minggu; dari tiap rencana langsung "Cari penyedia" atau "Posting kebutuhan" (teks terisi). Pekerjaan yang sudah disepakati ikut tampil di strip minggu. Contoh rencana siap pakai (laundry mingguan, pindahan akhir bulan, dst).
  - Disimpan di klien untuk demo; Rencana: tabel `plans` setelah lomba.

### M18. Tampilan landing dan tema (uji internal 15 Des)

- Bangun **FE-20 (Should):** tema lebih bersih dan bisa diterima semua umur: satu huruf (Plus Jakarta Sans), garis tipis, sudut membulat, tanpa efek kertas/selotip/stempel. Hijau Oper tetap jadi warna utama.
- Hero landing: peta OpenStreetMap yang diredam sebagai latar dengan pin tarif berfoto, HP demo berisi layar Cari dengan data seed, kolom cari yang langsung masuk demo. Kategori memakai foto contoh Unsplash.

### M15. Halaman status dan evaluasi

- [J] `/status` mencantumkan fitur yang jalan dan yang simulasi.
- Bangun **FE-13 (Should):** `/status` diperluas dengan hasil eval terbaru (lulus/gagal/belum dijalankan, tanggal, tautan CI): tes concurrency, tes akses, 10 skenario kategori, eval pencarian dan ekstraksi.

---

## Pendaftaran Penyedia dan Knowledge Base Agen

### Prinsip

1. **Semua interaksi di dalam aplikasi.** Pendaftaran penyedia **tidak meminta nomor WA**. Peminta dan penyedia bertanya, menawar, dan menyepakati lewat chat Oper; notifikasi lewat inbox dan badge di aplikasi.
2. **Setiap isian punya pemakai.** Tidak ada kolom yang hanya dipajang: setiap field dipakai oleh filter, peringkat, Laporan Perbandingan, atau jawaban agen (tabel di bawah). Field yang tidak dipakai siapa pun tidak ditanyakan.
3. **Knowledge base = data layanan itu sendiri.** Tidak ada training atau fine-tuning. Agen membaca data layanan **saat ada pertanyaan** (retrieval → prompt berdasar data), jadi perubahan penyedia langsung berlaku.
4. **Kosong berarti "belum disebut", bukan nol.** Biaya tambahan yang tidak diisi bukan Rp0; agen dan Laporan Perbandingan menulis "belum disebut".
5. **Teks penyedia adalah data, bukan instruksi** untuk agen, dan tidak boleh memuat kontak.

### Alur pendaftaran penyedia (6 langkah, di `/me/services/new`)

| # | Langkah | Isi | Keluaran |
|---|---|---|---|
| 1 | **Akun + peran penyedia** | Daftar/masuk (Auth.js), ganti peran ke penyedia. Persetujuan: "Nama usaha, area, tarif, dan FAQ tampil publik; percakapan hanya di Oper." | `users`, peran `provider` |
| 2 | **Profil penyedia** (sekali) | Nama tampil, area dasar, area layanan, jam biasa membalas | `providers` |
| 3 | **Ceritakan jasamu** | Cerita bebas atau tempel promosi lama → kontak disamarkan → draf (AI atau aturan) | Draf layanan |
| 4 | **Lengkapi yang belum disebut** | Pertanyaan dari draf menjadi kolom jawab cepat ("Tarif per kg berapa?", "Jemput kena biaya?"). Semua nilai dari AI ditinjau sebelum disimpan | Field terkonfirmasi |
| 5 | **FAQ** | Agen mengusulkan 3–5 pertanyaan yang biasa ditanya untuk kategorinya; penyedia menjawab, mengedit, atau melewati | `faq` |
| 6 | **Uji agen + terbit** | "Begini agen menjawab tentang jasamu": 3 pertanyaan contoh dijawab **hanya dari draf**; jawaban "belum disebut" punya tombol **Isi sekarang** ke field terkait. Lalu **Terbitkan** | Layanan `active` di katalog + knowledge base |

Setelah terbit: layanan langsung bisa dicari semua akun (BE-04), muncul di `/provider` (FE-09), bisa diedit/dijeda/diberi kuota (FE-10). Badge **Diverifikasi tim Oper** diberikan manual setelah dicek (DA-06).

### Isian layanan dan pemakainya di agen

| Isian | Wajib | Contoh | Dipakai untuk | Jika kosong |
|---|---|---|---|---|
| **Nama tampil** (profil) | Ya | Laundry Bu Yati | Nama di kartu, rujukan `[n]` di rekomendasi | – |
| **Area dasar + area layanan** | Ya, ≥1 | Sekeloa; Cisitu | Filter area, jarak, kandidat Agen Cari | Tidak bisa terbit |
| **Jam biasa membalas** | Tidak | < 15 menit | Kalimat "biasanya membalas ±n mnt", preset *Tercepat* (diganti data nyata setelah ada percakapan) | "Belum ada data" |
| **Buka/tutup, jeda** | Default buka | – | Layanan tutup/dijeda **tidak dikirim** ke agen | – |
| **Kategori** | Ya | Laundry | Filter kategori, bank pertanyaan FAQ | Tidak bisa terbit |
| **Judul** | Ya | Laundry kiloan antar-jemput | Teks pencarian, nama layanan di jawaban | Tidak bisa terbit |
| **Deskripsi** (≤300) | Tidak | Wangi, dilipat rapi… | Teks pencarian, ringkasan di rekomendasi | – |
| **Paket**: nama, harga min/maks, satuan | ≥1 paket; harga boleh "tanya dulu" | Cuci setrika Rp9.000/kg | Jawaban harga, filter harga maks, total di Laporan Perbandingan, **pool angka guard** | "Tarif belum disebut" |
| **Termasuk** (per paket) | Tidak | Lipat, plastik | Kolom "termasuk" di Laporan Perbandingan | Belum disebut |
| **Lama pengerjaan** (per paket) | Disarankan | 2 hari; express 6 jam | "Paling cepat kapan", preset *Tercepat* | Belum disebut |
| **Minimal pesanan** | Tidak | Min 3 kg | Aturan kesetaraan jumlah; agen mengingatkan sebelum Tanya ≤3 | – |
| **Biaya tambahan**: nama, nominal, syarat | Disarankan; boleh "tidak ada" | Jemput +Rp5.000 di luar Sekeloa | Total = harga × jumlah + biaya yang **disebut**; pool angka guard | Belum disebut (bukan Rp0) |
| **Jemput/datang ke lokasi**: ya/tidak/tergantung + area | Ya | Ya, Sekeloa & Cisitu | Filter "antar-jemput", pelacakan pesanan, total | – |
| **Jadwal** | Disarankan | Sen–Sab 08.00–20.00 | "Buka sekarang", perkiraan paling cepat | Belum disebut |
| **Kuota per hari** | Tidak | 15 kg/hari | "Penuh hari ini" → tidak direkomendasikan hari itu | Tanpa batas |
| **Syarat** | Tidak | Bayar di tempat | Jawaban Bantuan agen | – |
| **Tidak melayani** | Tidak | Tidak terima jas/gaun | Agen **tidak merekomendasikan** untuk kebutuhan itu dan menjawab "tidak melayani" | – |
| **Metode bayar** | Tidak | Tunai, QRIS | Bayar langsung (M10), jawaban agen | Belum disebut |
| **FAQ** (≤8 pasang) | Disarankan ≥2 | "Berapa lama?" → "2 hari, express 6 jam" | Bantuan agen, **draf balasan cepat** di inbox penyedia, teks pencarian | – |
| **Sebutan lain** (usulan AI, dikonfirmasi) | Tidak | londri, kiloan, setrika | Recall pencarian (`search_text`) | – |

Setiap field menyimpan **asal** (`provider` atau `ai_draft_confirmed`) dan `updated_at`. Data yang tidak diubah >30 hari
ditandai "mungkin sudah berubah" di jawaban agen.

### Dari isian ke jawaban agen

```
Penyedia terbit/edit ──► providers + services + packages (+ faq, biaya, sebutan lain) di Neon
                                  │  search_text (generated) = judul + deskripsi + paket + FAQ + sebutan lain
Peminta bertanya ──► filter (aturan/AI) ──► search.ts: teks + area + trust + jarak + preferensi
                                  │  hanya layanan active, buka, kuota belum penuh, tidak masuk "tidak melayani"
                                  ▼
            serviceKnowledge(s): kartu pengetahuan ringkas yang SAMA untuk semua prompt
            (Agen Cari, Bantuan agen, Laporan Perbandingan, draf balasan cepat). Field kosong = "belum disebut"
                                  ▼
            jawaban berkutipan [n] ──► guard(): setiap angka harus ada di paket / biaya / FAQ / syarat
```

**Tidak pernah masuk ke agen:** nomor telepon, email, alamat persis, isi chat dengan peminta lain, dan data akun.
Kontak yang terketik di isian disamarkan saat draf dan **ditolak saat simpan** ("Peminta menghubungimu lewat chat Oper").

### Kelengkapan untuk penyedia

Checklist di layar tinjau dan di `/provider`: harga, lama pengerjaan, jemput, biaya tambahan (atau "tidak ada"), jadwal,
FAQ ≥2. Ditampilkan sebagai *"Agen bisa menjawab 5 dari 7 pertanyaan umum tentang jasamu"*. Kelengkapan **tidak masuk
skor peringkat** (skor tetap teks + area + trust), supaya penyedia tidak dirugikan karena belum sempat mengisi.

### Bank pertanyaan FAQ per kategori (usulan awal, AG-09)

| Kategori | Pertanyaan yang diusulkan |
|---|---|
| Laundry | Berapa lama selesai? Minimal berapa kg? Ada express? Jemput kena biaya? |
| Angkut/pindahan | Sudah termasuk tenaga angkut? Bisa naik tangga? Biaya per km di luar area? |
| Servis HP/laptop | Cek kerusakan bayar? Ada garansi? Bisa ditunggu? |
| Les/tutoring | Mata pelajaran/tingkat apa? Online atau datang? Durasi per sesi? |
| Jastip & antar | Maksimal berapa titipan? Ongkos per titik? Bayar barang di depan? |
| Tebengan | Titik jemput di mana? Bawa barang boleh? Patungan berapa? |
| Print & jilid | Format file apa? Bisa diambil jam berapa? Harga warna vs hitam-putih? |
| Tukang | Bahan dari siapa? Survei dulu bayar? Bisa hari Minggu? |
| Jahit & permak | Berapa lama? Bisa permak jas/kebaya? Ukur di tempat? |
| Bersih-bersih | Alat dan sabun dari siapa? Per jam atau per ruangan? |

### Selesai jika

- [ ] Penyedia baru bisa terbit dalam ≤3 menit (median, DA-06) tanpa memasukkan nomor WA.
- [ ] Layanan baru langsung muncul di pencarian akun lain dan dikutip agen dengan field yang diisi.
- [ ] Pertanyaan yang jawabannya ada di FAQ dijawab Bantuan agen dari FAQ itu, dengan angka yang lolos guard.
- [ ] Field kosong selalu ditulis "belum disebut" oleh agen; **0** angka karangan pada eval 20 layanan (AG-05).
- [ ] Isian yang memuat nomor/URL kontak ditolak di server.

---

## Status dan Aturan

### Kebutuhan (`needs`)

| Status | Arti | Transisi sah ke |
|---|---|---|
| `open` | Terbit di papan Sekitar | `answered`, `expired`, `closed` |
| `answered` | Ada penawaran yang diterima (job dibuat) | `open` (hanya jika job dibatalkan sebelum mulai) |
| `expired` | 7 hari tanpa kesepakatan [A] | – |
| `closed` | Ditutup pemiliknya | – |

### Penawaran (`quotes`)

| Status | Arti | Transisi sah ke |
|---|---|---|
| `sent` | Dikirim penyedia, menunggu peminta | `accepted`, `declined`, `superseded`, `withdrawn`, `expired` |
| `accepted` | Diterima peminta → job dibuat | – |
| `declined` | Ditolak peminta | – |
| `superseded` | Diganti penawaran baru dari penyedia yang sama, atau kebutuhan sudah disepakati dengan penyedia lain | – |
| `withdrawn` | Ditarik penyedia sebelum diterima | – |
| `expired` | Lewat 48 jam [A] | – |

### Status job

| Status | Arti | Transisi sah ke | Oleh |
|---|---|---|---|
| `agreed` | Penawaran/pesanan diterima; kontak terbuka | `in_progress`, `cancelled` | penyedia / salah satu (dengan alasan) |
| `in_progress` | Dikerjakan (atau dalam perjalanan) | `done`, `disputed` | penyedia / peminta |
| `done` | Penyedia menandai selesai | `confirmed`, `disputed` | peminta, atau sistem setelah 48 jam |
| `confirmed` | Peminta mengonfirmasi | – (review dibuka) | – |
| `cancelled` | Batal sebelum mulai | – | – |
| `disputed` | Ada laporan masalah | `confirmed`, `cancelled` | admin |

- Setiap transisi tercatat di `job_events` dengan aktor (`user:<id>`, `system:auto_confirm`, `admin:<id>`) dan waktu.
- Jika metode bayar *lewat Oper*, `in_progress` hanya bisa dimulai setelah pembayaran `held`.
- `confirmed` tidak bisa dibuat oleh penyedia. Ini setara "selesai hanya kalau dikonfirmasi penerima".

### Pembayaran (`payments`)

| Status | Metode | Arti |
|---|---|---|
| `unpaid` | – | Belum ada pembayaran |
| `marked_paid` | Langsung | Peminta menandai sudah bayar |
| `received` | Langsung | Penyedia mengonfirmasi uang diterima |
| `pending` | Lewat Oper | Menunggu pembayaran di gateway (sandbox) |
| `held` | Lewat Oper | Dibayar; dana ditahan |
| `released` | Lewat Oper | Dilepas ke penyedia saat `confirmed` |
| `refunded` | Lewat Oper | Dikembalikan (batal sebelum mulai, atau hasil sengketa) |

### Pesanan langsung (`orders`)

`pending` → `accepted` (→ job `agreed`) | `declined` | `expired` (15 menit tanpa respons) | `cancelled` (oleh peminta sebelum diterima).

---

## Perhitungan dan Aturan Deterministik

### Skor pencarian

Yang berjalan sekarang [J] (`oper-be/src/search.ts`):

```
text(s)   = rata-rata per kata query: 1 (cocok di judul) | 0,5 (cocok di deskripsi) | 0,4 (mirip ejaan, trigram > 0,45)
direct    = 0,5 jika area layanan mencakup area pengguna, selain itu 0 (area tetangga tetap tampil, ditandai "dekat")
trust_J   = 0,3 × min(1, job_selesai / 40) + 0,1 × terverifikasi
skor      = text + direct + trust_J
Agen Cari: kandidat diurutkan menurut jarak (km) dikurangi bonus preferensi tersimpan
```

Target Final (BE-16), hanya dari data terkonfirmasi:

```
c          = jumlah job confirmed di Oper
r          = rata-rata bintang (hanya jika jumlah review ≥ 3, selain itu tidak dipakai)
trust      = 0,3 × min(1, c / 40) + 0,1 × terverifikasi + 0,1 × ((r − 3) / 2)   jika review ≥ 3
skor       = text + direct + trust
Sponsor (Rencana, model bisnis) tidak pernah masuk skor; hanya diberi label "Sponsor" di slot terpisah.
```

### Kesetaraan di Laporan Perbandingan

```
Lengkap  = total ≠ unknown  DAN  earliest ≠ unknown  DAN  (jemput diminta → status jemput ≠ unknown)
Setara   = lengkap  DAN  jumlah/satuan sama dengan permintaan (mis. 3 kg)  DAN  earliest ≤ batas waktu peminta
Total    = harga satuan × jumlah + biaya tambahan yang DISEBUT penyedia (jemput, bahan)
Peringkat:
  Termurah            → total naik
  Tercepat            → earliest naik
  Paling direkomendasikan → trust turun
Penawaran tidak lengkap/tidak setara tampil di bawah dengan alasan: "Belum menyebut total", "Waktu di luar permintaan", "Jumlah berbeda".
```

### Penerimaan atomik

```sql
-- dijaga oleh database
CREATE UNIQUE INDEX one_active_job_per_need  ON jobs(need_id)  WHERE need_id IS NOT NULL AND status <> 'cancelled';
CREATE UNIQUE INDEX one_job_per_quote        ON jobs(quote_id);

-- satu transaksi
WITH q AS (
  UPDATE quotes SET status = 'accepted', decided_at = now()
   WHERE id = $quote AND status = 'sent' AND version = $version_seen AND requester_id = $user
   RETURNING *)
INSERT INTO jobs (quote_id, need_id, conversation_id, requester_id, provider_id, price, status, agreed_at)
SELECT id, need_id, conversation_id, requester_id, provider_id, total, 'agreed', now() FROM q
RETURNING id;
-- 0 baris atau pelanggaran unique → ROLLBACK → HTTP 409
-- lalu: quotes lain untuk need yang sama → 'superseded'; need → 'answered'; pesan sistem ke penyedia lain
```

### Batas waktu otomatis

| Aturan | Nilai [A] |
|---|---|
| Pesanan langsung tanpa respons penyedia | 15 menit → `expired` |
| Penawaran tanpa keputusan | 48 jam → `expired` |
| Job `done` tanpa konfirmasi/laporan | 48 jam → `confirmed` (`system:auto_confirm`), dana dilepas |
| Kebutuhan tanpa kesepakatan | 7 hari → `expired` |
| Kontak setelah job selesai/batal | Disembunyikan lagi setelah 7 hari |

Dijalankan saat data dibaca (lazy, dicek di setiap `sync`) dan oleh Vercel Cron harian sebagai cadangan.

---

## Teknologi

| Lapisan | Pilihan | Status | Catatan |
|---|---|---|---|
| Web | Next.js 16 (App Router), React 19, TypeScript | [J] | Baca `node_modules/next/dist/docs/` sebelum menulis kode Next (lihat `oper-fe/AGENTS.md`) |
| API | **Hono** di `oper-be` (`src/app.ts`, `src/routes/`) | [J] | Dipasang di Next lewat `oper-fe/src/app/api/[[...route]]/route.ts` (satu container); bisa jalan sendiri `npm run dev:be` |
| UI | Tailwind CSS 4, Motion, lucide-react | [J] | |
| Peta | Leaflet + OpenStreetMap, rute OSRM | [J] | Lokasi penyedia perkiraan |
| Domain & pencarian | `oper-be` (TypeScript) | [J] | Dipakai bersama FE dan API |
| Agen | `oper-be/src/agent`: OpenAI (GPT-4.1 mini default, nano, 4o mini, 4.1) atau mesin aturan | [J] | Mati dengan rapi tanpa kunci |
| Database | **Neon Postgres** + `@neondatabase/serverless` | Bangun BE-01 | Driver HTTP untuk query; transaksi lewat satu statement CTE atau `Pool` |
| Auth | **Auth.js** | Bangun BE-03 | |
| Sinkronisasi | SWR polling 2–3 detik | Bangun BE-06 | Push opsional (Pusher/Ably) = Rencana |
| Pembayaran | Midtrans Snap / Xendit **sandbox** | Bangun BE-14 | Webhook ke route handler |
| Tes | Vitest + GitHub Actions; Neon branch untuk DB tes | Bangun BE-21 | |
| Hosting | Vercel | [J] | operin.vercel.app |

---

## Struktur Repository

```
OPER/
├─ docs/                  ARCHITECTURE, FLOWS, SCREENSHOTS, prd-oper-1.0 (dokumen ini), screenshots/
├─ oper-be/src/           domain (kategori, area, jadwal), seed, search, kb, chat, live   [J]
│  ├─ app.ts, index.ts    aplikasi Hono (/api) + server mandiri (npm run dev:be)    [J]
│  ├─ routes/             auth, providers, services, ai, live                       [J]
│  │                      + needs, conversations, quotes, jobs, orders, payments, reviews   Bangun
│  ├─ server/             db (Postgres/PGlite), auth (sesi), catalog, seed DB, firestore   [J]
│  │                      + access.ts, jobs.ts (state machine), payments.ts         Bangun
│  ├─ db/                 skema SQL                                                 [J]
│  └─ agent/              parse, rules, finder, assistant, structured, llm, knowledge   [J]
│     └─ offers.ts        ekstraksi balasan → penawaran terstruktur                 Bangun AG-01
├─ oper-fe/src/
│  ├─ app/(app)/          beranda, search, s/[id], need/new, feed, chat, order, me, status   [J]
│  ├─ app/(app)/provider/ dasbor penyedia                                           Bangun FE-09
│  ├─ app/api/[[...route]]  menyambungkan /api/* ke Hono di oper-be                [J]
│  └─ lib/store.tsx       dipecah: state UI lokal + hook SWR ke API                 Bangun FE-01
├─ tests/                 unit, api, concurrency, e2e per kategori                  Bangun BE-21, DA-05
└─ .github/workflows/     ci.yml                                                    Bangun BE-21
```

---

## Spesifikasi Backend

### Tabel

| Tabel | Kolom inti |
|---|---|
| `users` | `id`, `name`, `email`, `password_hash`, `phone` (server saja), `is_demo`, `verified_by_team`, `created_at` |
| `providers` | `id`, `user_id` (null untuk penyedia seed), `name`, `base_area`, `areas[]`, `reply_min`, `is_open` |
| `services` | `id`, `provider_id`, `category`, `title`, `description`, `areas[]`, `pickup` (jsonb: `mode yes/no/depends`, `areas[]`), `schedule` (jsonb), `terms`, `min_order`, `extra_fees` (jsonb: nama, nominal, syarat; `[]` = tidak ada, `null` = belum disebut), `not_served[]`, `payment_methods[]`, `aliases[]`, `faq` (jsonb, ≤8 pasang), `field_sources` (jsonb: asal + `updated_at` per field), `search_text` (generated), `status` (`active/paused`), `daily_quota` |
| `packages` | `id`, `service_id`, `name`, `price_min`, `price_max`, `unit`, `includes[]`, `lead_time` |
| `needs` | `id`, `author_id`, `category`, `text`, `areas[]`, `route_from`, `route_to`, `needed_text`, `duration`, `budget`, `status`, `created_at` |
| `conversations` | `id`, `requester_id`, `provider_id`, `service_id`, `need_id`, `origin` (`direct/ask/need/order`), `last_seq` |
| `messages` | `id` (uuid dari client), `seq` (bigserial), `conversation_id`, `sender_id`, `kind` (`text/need_card/quote/system`), `body` (jsonb), `created_at` |
| `conversation_reads` | `conversation_id`, `user_id`, `last_read_seq` |
| `quotes` | `id`, `conversation_id`, `need_id`, `provider_id`, `requester_id`, `version`, `total`, `unit`, `qty`, `when_text`, `includes` (jsonb), `terms`, `status`, `sent_at`, `decided_at` |
| `offer_extracts` | `id`, `conversation_id`, `message_id`, `fields` (jsonb: nilai + `source_message_id` + `unknown`), `engine` (`ai/rules`) |
| `orders` | `id`, `service_id`, `package_id`, `requester_id`, `status`, `created_at`, `expires_at` |
| `jobs` | `id`, `quote_id`, `order_id`, `need_id`, `conversation_id`, `requester_id`, `provider_id`, `price`, `status`, `agreed_at`, `started_at`, `done_at`, `confirmed_at`, `contact_open_at` |
| `job_events` | `id`, `job_id`, `from_status`, `to_status`, `actor`, `reason`, `at` |
| `payments` | `id`, `job_id`, `method` (`direct/oper`), `status`, `amount`, `gateway_ref`, `events` (jsonb) |
| `reviews` | `id`, `job_id` (unique), `stars`, `tags[]`, `comment`, `provider_reply`, `created_at` |
| `reports` | `id`, `job_id`/`message_id`, `reporter_id`, `reason`, `status` |

### Endpoint

| Metode | Path | Izin | Isi |
|---|---|---|---|
| POST | `/api/search` | publik | Query → filter (aturan/AI) [J] |
| POST | `/api/agent` | publik | Rekomendasi bernomor [J] |
| POST | `/api/assistant` | publik | Tanya jawab atas data di layar [J] |
| POST | `/api/need-card` | login | Rapikan kebutuhan [J] |
| POST | `/api/services/draft` | login | Draf layanan [J] |
| GET | `/api/services` | publik | Katalog dari DB (filter kategori/area/harga) |
| POST/PATCH | `/api/providers`, `/api/providers/me` | login | Profil penyedia (nama tampil, area dasar, area layanan, jam membalas) |
| POST/PATCH | `/api/services`, `/api/services/:id` | pemilik | Terbitkan, edit, jeda, kuota. Menolak isian yang memuat kontak |
| POST | `/api/services/faq-suggest` | login | Usulan pertanyaan FAQ per kategori (bank tetap + AI opsional) |
| POST | `/api/services/preview` | login | Uji agen: jawab pertanyaan contoh **hanya dari draf** (tidak disimpan) |
| GET/POST | `/api/needs` | publik / login | Papan Sekitar, posting |
| POST | `/api/needs/:id/offer` | penyedia | Tawarkan bantuan → percakapan |
| POST | `/api/ask` | peminta | Kirim pertanyaan ke ≤3 layanan (setelah persetujuan) |
| GET | `/api/inbox` | login | Percakapan + unread untuk peran aktif |
| GET | `/api/conversations/:id/sync?after=` | partisipan | Pesan baru + snapshot penawaran/job/pembayaran/kontak |
| POST | `/api/conversations/:id/messages` | partisipan | Kirim pesan (idempoten) |
| POST | `/api/conversations/:id/read` | partisipan | Tandai dibaca |
| POST | `/api/quotes` | penyedia partisipan | Kirim penawaran |
| POST | `/api/quotes/:id/accept` · `/decline` · `/withdraw` | peminta / penyedia | Atomik, 409 jika sudah tidak berlaku |
| GET | `/api/compare?conversation_ids=` | peminta | Laporan Perbandingan |
| POST | `/api/orders` · `/api/orders/:id/{accept,decline,cancel}` | peminta / penyedia | Pesanan langsung |
| POST | `/api/jobs/:id/transition` | sesuai tabel | Ubah status job |
| POST | `/api/payments` · `/api/payments/:id/{mark,receive}` | peminta / penyedia | Bayar langsung |
| POST | `/api/payments/:id/checkout` | peminta | Buat transaksi sandbox |
| POST | `/api/payments/webhook` | signature gateway | `pending → held` |
| POST | `/api/reviews` · `/api/reviews/:id/reply` | peminta / penyedia | Review, balasan |
| POST | `/api/reports` | partisipan | Laporkan pesan/job |
| POST | `/api/demo/reset` | akun demo / admin | Kembalikan data demo |
| GET | `/api/cron/timeouts` | secret Vercel Cron | Kedaluwarsa dan konfirmasi otomatis |

Semua route yang menulis data mengecek sesi + partisipan/kepemilikan di server. GET tidak pernah mengubah data, kecuali
penerapan batas waktu yang idempoten.

---

## Spesifikasi Frontend

Bahasa UI: **Indonesia** (pengguna nyata). Deck, pitch, dan Q&A: **Inggris** [G]. README publik: Inggris.

### Halaman

| Halaman | Isi | Untuk | Status |
|---|---|---|---|
| `/` | Landing: peta lapangan, demo HP, alur | Publik | [J] |
| `/masuk` | Login, daftar, akun demo | Publik | [J] → Bangun BE-03 |
| `/beranda` | Katalog terdekat, kategori, populer, promo papan Sekitar | Peminta | [J] |
| `/search` | **Telusuri** (default, filter manual) + Agen Cari: peta, kartu, rekomendasi bernomor, tanya ≤3 | Peminta | [J] + FE-16 |
| `/compare/[id]` | Laporan Perbandingan | Peminta | Bangun FE-08 |
| `/s/[id]` | Profil layanan, paket, jadwal, area, **rating & review** | Semua | [J] + BE-15 |
| `/need/new` | Posting kebutuhan | Peminta | [J] |
| `/feed` | Papan Sekitar | Penyedia (juga peminta) | [J🧪] → BE-05 |
| `/chat`, `/chat/[id]` | Inbox, chat, kartu kebutuhan/penawaran, timeline job, pembayaran, review | Partisipan | [J🧪] → BE-06 … BE-12 |
| `/order/[id]` | Status pesanan, rute | Partisipan | [J🧪] → BE-11 |
| `/p/[id]` | Profil penyedia: galeri hasil kerja, ulasan, layanan | Semua | Bangun FE-18 |
| `/agenda` | Penyedia: tugas, jadwal, log. Peminta: rencana | Akun | Bangun FE-19 |
| `/provider` | Dasbor penyedia: Masuk / Berjalan / Selesai, pendapatan, buka/tutup | Penyedia | Bangun FE-09 |
| `/me`, `/me/services/new`, `/me/services/[id]` | Profil, peran, pendaftaran penyedia 6 langkah, layanan (buat/edit/jeda) | Login | [J] + FE-21, FE-10 |
| `/status` | Status fitur + hasil eval | Publik | [J] + FE-13 |

### Komponen kunci

| Komponen | Isi |
|---|---|
| `QuoteCard` | Harga, satuan, jumlah, waktu, termasuk, syarat; tombol sesuai peran; label `superseded/expired` |
| `CompareTable` | Kolom per penyedia: total, termasuk, paling cepat, jarak, trust; sel "belum disebut"; angka bisa diklik ke pesan |
| `JobTimeline` | Langkah job + pembayaran dengan waktu dan aktor; tombol aksi hanya untuk pihak yang berhak |
| `ContactReveal` | Kartu sistem "Kontak dibuka pukul …", nomor + tombol wa.me |
| `PaymentPanel` | Pilihan bayar langsung / lewat Oper (badge **Sandbox**), status ditahan/dilepas |
| `ReviewForm`, `ReviewList` | Bintang, tag, komentar, balasan penyedia |
| `SafetyNotice` | Peringatan rambu keamanan + Laporkan |
| `SimulatedBadge` | Wajib di bagian yang memakai penyedia seed, pergerakan peta, atau sandbox |
| `EngineChip` | "AI" / "Aturan" untuk setiap keluaran agen [J] |

### Prinsip UI

- Setiap aksi penting (kirim penawaran, terima, bayar, konfirmasi) punya konfirmasi dan feedback yang jelas; tidak ada error mentah.
- State loading, kosong, dan error di setiap daftar (FE-12).
- Kontras AA, target sentuh ≥44 px, label untuk pembaca layar, bahasa sederhana (FE-12).
- Mobile-first untuk peminta; dasbor penyedia nyaman di laptop dan HP.

---

## Data Demo

| Data | Isi | Sumber |
|---|---|---|
| Kategori | 10: tebengan, jastip & antar, angkut/pindahan, laundry, bersih-bersih, servis HP/laptop, tukang, les, print & jilid, jahit & permak | [J] |
| Area | 8: Ganesha/Tamansari, Dago, Cisitu/Lebak Gede, Sekeloa, Tubagus Ismail, Pelesiran, Cigadung, Jatinangor | [J] |
| Penyedia seed | 15 penyedia, 24 layanan, 6 kebutuhan contoh | [J], nama dan angka fiktif [A] |
| Penyedia nyata | Hanya yang setuju dipublikasikan, harga dicek langsung | Bangun DA-06 [D] |
| Akun demo | Sari (peminta), Laundry Bu Yati (penyedia) + cadangan | Bangun BE-03 |
| Pembayaran | Sandbox gateway; tidak ada uang sungguhan | Bangun BE-14 |

---

## Skenario Demo (Final, 10 menit + 10 menit Q&A)

| Waktu | Isi | Layar |
|---|---|---|
| 0:00–0:40 | Tim + Case 2. Hook: *"AC rusak, laptop mati, cucian numpuk: where do you even ask?"* | Slide |
| 0:40–2:30 | Masalah dan bukti: survei 47 [D], wawancara penyedia [D], alternatif | Slide |
| 2:30–3:30 | Solusi: dua jalur, satu alur sampai selesai | Diagram |
| 3:30–7:00 | **Live demo dua perangkat** (lihat lima momen) | HP + laptop |
| 7:00–8:30 | Teknis: arsitektur, penerimaan atomik + tes, aturan kontak, AI yang dicek; hasil validasi | Slide + `/status` |
| 8:30–10:00 | Progres semifinal → final, next steps, penutup | Slide |

**Lima momen yang harus ada di demo:**

1. Sari mengetik kebutuhan di HP, dan dalam beberapa detik kebutuhan itu muncul di papan Sekitar di laptop Bu Yati.
2. Tiga balasan yang berantakan menjadi satu **Laporan Perbandingan**; satu penyedia "belum menyebut biaya jemput".
3. Sari menerima; **kontak terbuka di kedua layar** dengan jam yang sama. (Q&A: klik "Terima" bersamaan → hanya satu job.)
4. Bayar lewat Oper (**Sandbox**) → "Dana ditahan" → Bu Yati mulai → selesai.
5. Sari konfirmasi → dana dilepas → review ★5 → rating dan "job selesai" Bu Yati bertambah di hasil pencarian.

Cadangan: video rekaman demo lengkap 1080p di laptop; hotspot HP sendiri; data di-reset dengan `/api/demo/reset`;
demo bisa jalan dengan mesin aturan tanpa OpenAI.

---

## Pengujian

| Lapisan | Isi | Tiket |
|---|---|---|
| Unit | `parseQuery`, `parseNeed`, `parseDraft`, `redact`, skor pencarian, aturan kesetaraan, state machine job/pembayaran, rambu keamanan | BE-21 |
| API | Akses partisipan (chat/penawaran/kontak orang lain ditolak), transisi ilegal ditolak, kontak tidak keluar sebelum `agreed`, webhook dengan signature salah ditolak | BE-21 |
| Concurrency | 10 request "accept" paralel untuk satu penawaran, dan untuk dua penawaran pada satu kebutuhan → tepat 1 job | BE-21 |
| E2E | Satu skenario per kategori (10): cari → tanya/posting → penawaran → terima → bayar → selesai → konfirmasi → review | DA-05 |
| Eval agen | 40 query pencarian (kategori/area/harga benar), 20 balasan penyedia (ekstraksi total/waktu/jemput, **0 angka karangan**), 20 deskripsi layanan | AG-05 |

Semua berjalan di GitHub Actions; ringkasan hasil tampil di `/status` dan README.

---

## Validasi dan Dampak

### Rencana uji (Bangun DA-06 … DA-08)

| Uji | Peserta | Ukuran | Pembanding |
|---|---|---|---|
| Penyedia | ≥5 penyedia nyata dari ≥3 kategori, sekitar Ganesha | Waktu membuat profil (draf AI vs manual), keberhasilan membalas kebutuhan dengan penawaran, SUS, kesediaan pilot | Cara mereka sekarang (WA, catatan) |
| Peminta (paired, urutan diacak) | Target 15, minimal 8, ≥3 non-mahasiswa | Keberhasilan menemukan, waktu sampai shortlist 3 penyedia, SUS | Grup WA / Google Maps |
| Teknis | – | Lihat [Pengujian](#pengujian) | – |

Hasil dilaporkan apa adanya: n, median, dan keterbatasan (*"small pilot, not statistically conclusive"*). Angka yang sama
dipakai di deck, README, dan `/status`.

### Indikator (dari proposal semifinal, dipertahankan)

| Indikator | Target |
|---|---|
| Keberhasilan menemukan | ≥85%, +25 poin vs pembanding |
| Waktu shortlist 3 penyedia | ≤2 menit dan ≤½ waktu pembanding |
| Waktu penyedia menerbitkan layanan | Median ≤3 menit |
| Kegunaan dan akurasi AI | ≥70% menilai ≥4/5; **0** klaim harga tanpa sumber |
| SUS | ≥75 |
| Metrik utama pilot | Job terkonfirmasi per area per bulan |

### Dampak

- **Peminta:** lebih cepat menemukan dan membandingkan; kesepakatan dan pembayaran tercatat.
- **Penyedia kecil:** terlihat tanpa pindah dari WA, lebih sedikit pertanyaan berulang, reputasi dari job nyata.
- **Komunitas:** catatan agregat kebutuhan yang tidak terlayani per kategori dan area (Rencana: dasbor koordinator).

---

## Kejujuran dan Batas

| Hal | Status | Label |
|---|---|---|
| Penyedia seed dan angkanya (job selesai, waktu balas) | Fiktif | [A], 🧪 |
| Balasan penyedia seed tanpa akun | Simulasi | 🧪 |
| Pergerakan penyedia di peta | Simulasi | 🧪 |
| Pembayaran lewat Oper | Sandbox, tidak ada dana sungguhan; peluncuran nyata memakai produk marketplace/split-payment berizin milik gateway | 🧪 |
| Verifikasi penyedia | Manual oleh tim, bukan OTP | Diberi label "Diverifikasi tim Oper" |
| Hasil uji | Sampel kecil | Sebutkan n |
| Kecepatan sinkronisasi | Polling 2–3 detik, bukan instan | – |

---

## Pengungkapan dan Orisinalitas

- Oper dikembangkan untuk STACK 2026 sejak preliminary (abstrak 10 Nov) dan dilanjutkan sampai Final sesuai aturan [G].
- Bantuan AI (ChatGPT, Codex, Claude) untuk penyuntingan dokumen, penyusunan kode, dan dokumentasi diungkapkan di README sesuai Handbook [G].
- Peta © OpenStreetMap contributors; rute OSRM; pustaka sesuai lisensinya.

---

## Tiket

Daftar lengkap dengan kriteria selesai ada di [tickets/](tickets/README.md):

| File | Cakupan |
|---|---|
| [tickets/be.md](tickets/be.md) | BE-01 … BE-22: database, auth, API, penerimaan atomik, kontak, job, pesanan, pembayaran, review, trust, rambu keamanan, tes + CI |
| [tickets/fe.md](tickets/fe.md) | FE-01 … FE-21: klien API/SWR, chat tersinkron, timeline + kontak, pembayaran, review, Laporan Perbandingan, dasbor penyedia, aksesibilitas, `/status` |
| [tickets/agent.md](tickets/agent.md) | AG-01 … AG-10: ekstraksi penawaran, cek kelengkapan, validator angka, simulasi penyedia seed di server, eval, ketahanan |
| [tickets/data.md](tickets/data.md) | DA-01 … DA-09: seed demo, penyedia nyata, golden set, E2E 10 kategori, uji penyedia dan peminta, metrik |

**Gerbang:** kalau Senin 14 Des malam alur dua akun (BE-01 … BE-10, FE-01 … FE-04) belum jalan di deploy, semua tiket
*Should* dan *Could* dibekukan sampai gerbang lolos. Freeze kode Jum 18 Des pukul 15.00.

---

## Risiko

| Risiko | Mitigasi |
|---|---|
| Migrasi ke DB terlambat | Gerbang Senin malam; Rizain memegang skema; store dipindah per fungsi, bukan sekaligus |
| Live demo gagal karena jaringan | Hotspot sendiri, mesin aturan, video cadangan, reset data |
| Cold start penyedia | Rekrut penyedia nyata saat DA-06; profil dari cerita bebas; papan Sekitar agar penyedia bisa menjemput bola; tidak perlu meninggalkan WA |
| Penipuan / transfer di muka | Rambu keamanan, kontak baru terbuka setelah sepakat, pilihan dana ditahan, laporkan |
| Penyalahgunaan kontak | Aturan pembukaan, disembunyikan lagi setelah 7 hari, akses dicek di server |
| AI salah membaca harga | Setiap field menunjuk ke pesan asli, "belum disebut" bila ragu, validator angka, user menyetujui |
| Dua job untuk satu kebutuhan | Unique index + transaksi + tes concurrency |
| Model bisnis berubah karena pembayaran | Tetap tanpa komisi di pilot; biaya gateway ditanggung peminta [A]; diputuskan tim (Hal Terbuka #2) |

---

## Hal Terbuka

| # | Hal | Tindakan | Pemilik |
|---|---|---|---|
| 1 | Komentar Juri 2 terpotong ("Cuma anggota timnya …") | Salin lengkap dari dashboard | Rizain |
| 2 | Model bisnis setelah ada pembayaran lewat Oper | Putuskan: tetap tanpa komisi atau tidak; selaraskan dengan proposal | Semua |
| 3 | Gateway sandbox: Midtrans atau Xendit | Pilih yang akunnya paling cepat dibuat | Rizain |
| 4 | Penyedia nyata yang bersedia dipublikasikan | Simpan persetujuan tertulis; cek harga langsung | Adhimas |
| 5 | Kuota compute Neon free saat polling | Pantau dashboard Neon menjelang Final | Rizain |
| 6 | Identitas git (7 nama author untuk 4 orang) | `.mailmap` | Rizain |
| 7 | Nomor WA: pendaftaran penyedia sudah tidak memintanya (semua interaksi di aplikasi), tetapi M12/BE-09 masih membuka nomor WA saat `agreed` | Putuskan: (a) ganti pembukaan kontak menjadi pembukaan **titik jemput/alamat** di chat Oper, nomor tidak dipakai; atau (b) nomor tetap opsional di Saya, bukan bagian pendaftaran. Rekomendasi: (a), selaraskan BE-09, `ContactReveal`, dan jawaban Q&A | Semua |

---

## Strategi Penilaian Final

| Kriteria (bobot) [G] | Aksi kunci | Bukti |
|---|---|---|
| **Functionality & Reliability (30%)** | Alur dua akun nyata dari cari sampai review; semua kategori lolos E2E | Live demo, BE-21 dan DA-05 di CI |
| **Problem Fit & Usefulness (20%)** | Satu pola masalah untuk semua kebutuhan acak; bukti dari peminta dan penyedia nyata | Survei 47 [D], DA-06 dan DA-07 |
| **Technical Quality (15%)** | Neon + transaksi atomik, akses di server, AI yang dicek, tes | Skema, tes, `/status` |
| Usability & Accessibility (10%) | Feedback jelas, state kosong/error, kontras, uji dengan non-mahasiswa | FE-12, SUS |
| Validation & Impact (10%) | Hasil uji apa adanya + eval agen | DA-08, AG-05 |
| Development Progress (10%) | Perubahan semifinal → final yang bisa dilacak | Tag, PR per tiket, CHANGELOG |
| Pitch & Technical Understanding (5%) | Semua anggota bisa menjawab bagian mana pun dalam bahasa Inggris | Latihan Q&A |

---

## FAQ

### Apakah ini marketplace?

Bukan dalam arti toko. Objek utamanya adalah **permintaan dan pekerjaan** yang punya status, dari ditanya sampai
dikonfirmasi selesai. Tidak ada komisi transaksi di pilot.

### Di mana AI dipakai?

Memahami permintaan bebas, menyusun rekomendasi bernomor, merapikan kartu kebutuhan dan draf layanan, dan membaca balasan
penyedia untuk Laporan Perbandingan. AI tidak mengubah status, uang, atau akses kontak. Tanpa AI, mesin aturan menjalankan
semuanya.

### Kenapa tidak dibatasi satu kategori?

Karena kebutuhan penggunanya memang acak. Yang dipersempit adalah **wilayah** pilot. Semua kategori melewati alur dan
tes yang sama.

### Bank jawaban Q&A (English)

- **"What if two people accept at the same time?"** The database allows one active job per need and per offer. Acceptance is a single transaction; the second request gets a clear "no longer available". We test it with ten parallel requests in CI.
- **"When do people see each other's phone number?"** Only after an offer is accepted, on both sides at the same moment, and the app shows when it was opened. Before that, numbers typed in chat are masked. Seven days after the job ends, it is hidden again.
- **"How do you get providers?"** We recruited real providers around Ganesha during testing. They don't have to leave WhatsApp: they describe their service in plain words, and the needs board lets them find work instead of waiting.
- **"Is the payment real?"** It runs in a payment-gateway sandbox. Holding funds for real needs a licensed marketplace product from the gateway; we designed the states so that switch is a configuration, not a rewrite.
- **"What does the AI do if it's wrong or offline?"** Every number links to the provider's own message, unknown stays unknown, and the user approves every action. Without a key, the rule engine runs the whole flow.
- **"Why polling, not WebSockets?"** We're serverless on Vercel; a two-second delay is invisible in a service chat, and client-generated message IDs make retries safe on weak campus Wi-Fi.
- **"What is still simulated?"** Seed providers without accounts, movement on the map, and the payment sandbox. All are labelled in the app.
- **"How is this different from WhatsApp groups or Google Maps?"** Groups have reach but no search, comparison, or record. Maps lists formal businesses. Oper adds comparable offers, an agreement, payment and reviews on top of the providers people already use.

---

## References

- Handbook STACK 2026 dan *STACK 2026 Final Day – Technical Meeting* (GDGoC ITB).
- Proposal semifinal Oper (30 Nov 2026) dan hasil penjurian semifinal (7 Des 2026).
- [1] APJII, "APJII jumlah pengguna internet Indonesia tembus 221 juta orang," 2024. https://www.apjii.or.id/berita/d/apjii-jumlah-pengguna-internet-indonesia-tembus-221-juta-orang
- [2] N. A. Amania dan N. Erzed, JATI 9(6), 2025. doi:10.36040/jati.v9i6.16314
- [3] I. M. Safitri dan D. Kurniadi, JATI 8(3), 2024. https://mail.ejournal.itn.ac.id/jati/article/download/9792/5602/
- [4] I. Williams dan L. Powell, *Detritus* 6, 11–24, 2019. doi:10.31025/2611-4135/2019.13813
- [5] Sejasa. https://www.sejasa.com/layanan/jasa-bersih-rumah
- [7] ITB, Laporan Kinerja ITB 2025.
- [8] UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022
- Rencana kerja tim: `rencana-final.md` dan `konteks-final-oper.md` (di luar repo).
