# PRD: Oper

> Mengubah permintaan layanan yang tenggelam di chat WhatsApp menjadi alur layanan yang terlacak, untuk penyedia jasa kecil dan komunitas di lingkungan sekitar kampus.
>
> Tim: Gedagedigedagedahack · **Case 2: Stronger Communities and Everyday Services** · Pilot: lingkungan sekitar Kampus ITB Ganesha (Dago, Cisitu, Sekeloa, Tamansari, Tubagus Ismail) dan Jatinangor
> Status dokumen: v2.1 (29 Nov 2026) · Pemilik: tim produk
>
> Riwayat perubahan:
> - **v2.0:** fokus dipindah dari "bursa yang bisa dicari" ke alur permintaan layanan (intake → routing → antrian → selesai).
> - **v2.1:** Oper **terbuka untuk semua orang**. Mahasiswa, warga, dan usaha kecil memakai alur, label, dan aturan yang sama. Verifikasi email kampus diganti verifikasi nomor + rekam jejak + pengakuan komunitas. Ditambah ruang komunitas dan rekap permintaan untuk grup WA.

---

## 1. Ringkasan

Di lingkungan sekitar kampus, banyak layanan sehari-hari dijalankan lewat grup WhatsApp dan media sosial:
- jastip dan antar barang
- tebengan
- angkut pindahan kos
- bersih-bersih kamar, laundry, servis elektronik, dan perbaikan kecil
- les, print dan jilid
- oper barang bekas saat pindahan

Penyedianya beragam: mahasiswa, warga sekitar, dan usaha kecil. Semuanya punya masalah yang sama, yaitu tidak punya alat operasional. Permintaan masuk lewat banyak grup dan japri, tenggelam dalam hitungan jam, lalu direkap tangan ke notes atau buku.

Oper menambahkan **lapisan layanan** di atas WhatsApp:
1. **Intake.** Pesan yang sudah ada (penawaran, permintaan, atau chat berisi banyak order) di-share satu ketuk atau di-paste. AI agent merapikannya jadi data terstruktur dan menandai yang tidak disebut sebagai "Tidak disebut" tanpa mengarang.
2. **Routing.** Permintaan dikirim ke penyedia yang kategori, area/rute, jadwal, dan kuotanya cocok. Penyedia juga bisa menelusuri papan permintaan terbuka di areanya.
3. **Antrian & status.** Penyedia melihat antrian, mengirim tawaran, menerima, dan menandai selesai. Setiap permintaan punya status dan waktu tercatat.
4. **Rekap.** Chat order yang berantakan berubah jadi tabel rekap lengkap dengan total dan daftar order yang ambigu.
5. **Ruang komunitas.** Pengelola kos, pengurus RW, atau komunitas bisa membuat ruang untuk lingkungannya. Di sana mereka bisa mengakui penyedia yang mereka kenal, melihat permintaan yang belum terlayani, dan menyalin rekap permintaan harian ke grup WA mereka.

Oper **tidak menggantikan grup WA.** Grup tetap jadi tempat jangkauan. Oper menjadi meja layanan, antrian, dan catatannya.

**Satu aturan untuk semua pengguna.** Oper tidak membedakan mahasiswa dan masyarakat umum. Siapa pun bisa meminta dan menawarkan layanan dengan alur yang sama. Kepercayaan dibangun dari hal yang bisa dibuktikan: nomor terverifikasi, jumlah layanan yang selesai, dan pengakuan komunitas. Status atau institusi tidak dipakai.

## 2. Masalah

| # | Masalah | Siapa yang terdampak | Akibat |
|---|---------|----------------------|--------|
| M1 | **Permintaan hilang.** Permintaan diposting di banyak grup, story, dan akun media sosial, lalu tenggelam. Tidak ada yang tahu apakah sudah dijawab. | Peminta | Respons lambat, posting ulang berkali-kali, batal |
| M2 | **Rekap manual rawan salah.** Penyedia menyalin order dari chat ke notes/buku/spreadsheet. Ada revisi, "sama kayak kemarin", dan order batal. | Penyedia | Order terlewat, qty/harga salah, dobel booking |
| M3 | **Tidak tahu harus ke siapa.** Penyedia tersebar di banyak grup tanpa info area, jadwal, dan tarif yang seragam. Penyedia baru sulit dikenal. | Peminta & penyedia | Permintaan tidak bertemu penyedia yang sebenarnya tersedia; penyedia kehilangan pemasukan |
| M4 | **Sulit menilai kepercayaan.** Di grup terbuka tidak ada tanda siapa yang pernah menyelesaikan layanan dengan baik. | Peminta | Ragu memakai penyedia baru, rawan penipuan |
| M5 | **Kebutuhan musiman tidak sinkron.** Saat pindahan akhir semester, barang dijual buru-buru dan jasa angkut kewalahan, sementara peminta barang yang sama datang berbulan-bulan kemudian. | Peminta, komunitas | Barang terbuang, permintaan angkut tak terlayani |
| M6 | **Alat yang ada minta pindah platform.** Marketplace sebelumnya minta posting ulang di aplikasi baru. | Penyedia | Adopsi rendah, data kosong |

Pemetaan ke hasil yang dituju Case 2:

| Hasil Case 2 | Masalah | Indikator Oper |
|---|---|---|
| **Faster responses** | M1, M3 | Waktu sampai tawaran pertama, % permintaan terpenuhi |
| **Fewer errors** | M2 | Error rekap order (salah item/qty/harga, terlewat, batal ikut terhitung) |
| **Easier access to services** | M3, M4, M5, M6 | Jumlah tempat yang dicek peminta, waktu penyedia untuk mengumumkan layanan, jumlah penyedia aktif per area |

### 2.1 Bukti

**Konteks nasional** *(angka wajib dicek ulang di sumber primer sebelum dikutip, lihat [TODO A6](TODO.md#a6-verifikasi-sumber-sekunder))*:
- Pengguna internet Indonesia sekitar 221 juta jiwa (APJII, 2024) [5]. Saluran digital sudah dipakai luas, tapi pencarian jasa lokal masih lewat media sosial dan grup chat yang tidak terstruktur.
- Tingkat pengangguran terbuka Agustus 2023 sebesar 5,32% (BPS) [6]. Banyak orang punya keterampilan praktis tanpa saluran efektif untuk menawarkan jasanya.

**Dari literatur (konteks kampus dan pindahan):**
- Kampus menghasilkan banyak barang layak pakai saat mahasiswa pindahan, sehingga muncul skema reuse akhir semester [1].
- Di Universitas Esa Unggul, barang bekas dipromosikan lewat media sosial pribadi dengan jangkauan terbatas, sehingga orang lain sulit menemukannya [2].
- Di Universitas Negeri Padang, 17 dari 21 mahasiswa yang diwawancara memilih menjual barang sebelum pulang, sementara banyak mahasiswa baru tidak tahu barang itu dijual murah [3].

**Dari lapangan (lingkungan sekitar ITB):** sedang dikumpulkan, dengan protokol di [TODO §A](TODO.md#a-riset--bukti-lapangan):
- Hitungan permintaan di grup WA lingkungan/kos dan media sosial selama 30 hari: volume, % tanpa balasan publik, median jeda balasan, % diposting ulang.
- Wawancara 6 penyedia: 3 di antaranya bukan mahasiswa (mis. laundry, servis, angkut).
- Survei peminta (n ≥ 30) dari mahasiswa dan warga.

> Bagian ini **wajib diperbarui dengan angka nyata** sebelum proposal dikirim. Angka yang belum diukur tidak boleh ditulis.

### 2.2 Alternatif yang ada

| Alternatif | Intake dari chat | Status/antrian | Routing ke penyedia | Rekap otomatis | Menempel di komunitas lokal | Kelebihan nyata |
|---|---|---|---|---|---|---|
| Grup WA lingkungan/kos/angkatan | – | – | – | – | ✅ | Semua orang sudah di sana, gratis |
| Media sosial (X, FB group, IG story) | – | – | – | – | sebagian | Jangkauan luas |
| Rekomendasi mulut ke mulut | – | – | – | – | ✅ | Kepercayaan tinggi |
| WhatsApp Business (katalog, label) | sebagian | label manual | – | – | ✅ | Gratis, familier |
| Google Form + Spreadsheet | – (isi ulang) | manual | – | sebagian | – | Fleksibel |
| Aplikasi jasa on-demand per kategori *(daftar aplikasi yang masih aktif dicek di TODO A4)* | – | ✅ | ✅ | – | – | Proses rapi, pembayaran terintegrasi |
| Marketplace freelance global (mis. Fiverr) | – | ✅ | – | – | – (fokus jasa digital) | Kategori jasa digital sangat luas |
| Marketplace kampus [2][3][4] | – (posting ulang) | – | – | – | rendah | Khusus kampus |
| **Oper** | ✅ | ✅ | ✅ | ✅ | ✅ (menempel di WA + ruang komunitas) | – |

**Posisi Oper:** aplikasi jasa on-demand dan marketplace freelance meminta penyedia dan peminta pindah ke ekosistem baru. Biasanya juga dibatasi per kategori atau berfokus pada jasa digital. Oper mengambil arah sebaliknya. Oper memproses pesan yang sudah beredar di grup lokal dan menambahkan lapisan operasional (intake, status, routing, rekap) tanpa memaksa siapa pun meninggalkan WhatsApp.

## 3. Tujuan & non-tujuan

**Tujuan**
- G1: Penyedia bisa mengumumkan layanan dari pesan WA yang sudah ada dalam **< 60 detik**.
- G2: Permintaan yang cocok sampai ke penyedia dalam **< 5 detik** setelah terbit, dan peminta mendapat tawaran pertama **lebih cepat** dibanding posting di grup WA.
- G3: Rekap 30 order dari chat **lebih cepat dan dengan error lebih sedikit** dibanding rekap manual.
- G4: Setiap permintaan punya status yang jelas dan tidak ada yang "menggantung" tanpa diketahui.
- G5: Aman untuk semua orang. Nomor terverifikasi untuk menawarkan jasa, kontak hanya terbuka setelah tawaran diterima, dan ada rekam jejak serta lapor.
- G6: Satu komunitas bisa melihat dan mengelola permintaan layanan di lingkungannya.

**Non-tujuan (v1)**
- **Pembayaran dan escrow.** Transaksi tetap langsung antara kedua pihak. Integrasi pembayaran menambah beban regulasi dan biaya yang tidak sebanding untuk pilot lokal.
- **Verifikasi KTP.** Data identitas sangat sensitif menurut UU PDP. Untuk pilot cukup nomor terverifikasi + rekam jejak + pengakuan komunitas.
- Chat in-app (komunikasi tetap di WhatsApp lewat deep link).
- Rating bintang publik (diganti konfirmasi selesai dan "akan merekomendasikan", lihat F6.7).
- Multi-kota (arsitektur siap, pilot satu wilayah).
- Scraping otomatis grup WA/media sosial (melanggar ToS dan privasi, lihat §12).
- Pelacakan lokasi real-time penyedia.

## 4. Pengguna & persona

Semua orang memakai satu jenis akun. Seseorang bisa menjadi peminta hari ini dan penyedia besok. "Penyedia" dan "peminta" adalah **peran dalam satu permintaan**, bukan jenis akun. Oper tidak menampilkan atau memakai status mahasiswa/non-mahasiswa.

Peran utama:
1. **Penyedia jasa kecil** (yang mengelola layanan): jastip, tebengan, angkut, laundry, bersih-bersih, servis elektronik/perbaikan kecil, les, print. Bisa perorangan atau usaha kecil.
2. **Peminta layanan**: penghuni kos, warga, dan siapa pun di area pilot.
3. **Koordinator komunitas**: pengelola kos, pengurus RW, pengurus asrama, admin grup lingkungan. Mereka membuat ruang komunitas dan mengakui penyedia yang mereka kenal.

> Persona di bawah adalah **hipotesis awal**. Persona akan direvisi dari hasil wawancara penyedia ([TODO A2](TODO.md#a2-wawancara-penyedia)).

| Persona | Deskripsi | Kebutuhan utama |
|---------|-----------|-----------------|
| **Dimas, admin jastip** | Buka jastip makanan Jatinangor–Ganesha 3×/minggu, 30–50 order per batch dari 2 grup + japri. Merekap order di notes HP. | Rekap tanpa salah, tahu kuota tersisa, tidak ada order terlewat |
| **Bu Rina, laundry kiloan di Cisitu** | Menerima order antar-jemput lewat WA dari penghuni kos sekitar, mencatat di buku. | Order antar-jemput tidak terlewat, dikenal penghuni kos baru |
| **Pak Asep, jasa angkut & servis di Sekeloa** | Punya mobil bak, sibuk saat musim pindahan, dihubungi dari mulut ke mulut. | Dikabari saat ada yang butuh angkut di areanya; tidak di-spam |
| **Sari, penghuni kos** | Butuh tebengan ke Jatinangor Jumat sore dan bantu angkut lemari saat pindah kos. | Tulis permintaan sekali, dapat tawaran cepat dari penyedia yang bisa dipercaya |
| **Kak Wulan, pengelola kos Sekeloa (koordinator)** | Mengurus 40 kamar dan grup WA penghuni, sering ditanya "ada yang tahu tukang/laundry/angkut?". | Punya daftar penyedia yang ia percaya dan tahu permintaan apa yang belum terlayani |

Cakupan pilot: **jasa umum lingkungan** (tebengan, jastip/antar, angkut pindahan, laundry, bersih-bersih, servis/perbaikan kecil, les, print/jilid) dan **oper barang** (perabot dan peralatan kos, peralatan belajar).

## 5. Fitur & requirement

Prioritas: **P0** = wajib untuk demo prototipe (30 Nov), **P1** = wajib untuk Final Day (16 Des), **P2** = setelah kompetisi.

### F1. Intake: share / paste → data terstruktur (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F1.1 | Halaman `/new` dengan textarea paste besar + tombol "Rapikan" | P0 |
| F1.2 | PWA **Web Share Target**: dari WhatsApp → Share → Oper, teks langsung masuk `/new` | P1 (Android); iOS fallback "Tempel dari clipboard" |
| F1.3 | Agent mengklasifikasi niat pesan: **penawaran** (layanan/barang), **permintaan**, **batch order**, atau bukan ketiganya | P0 |
| F1.4 | Satu pesan berisi banyak item/layanan dipecah jadi banyak draft | P0 |
| F1.5 | Ekstraksi penawaran layanan: kategori, judul, area/rute (asal–tujuan), jadwal (hari/jam), tarif (min/max/satuan), kuota, lingkup | P0 |
| F1.6 | Ekstraksi permintaan: kategori, kebutuhan, area/rute, waktu dibutuhkan, budget, catatan | P0 |
| F1.7 | Ekstraksi barang: judul, harga, kondisi (skala baku §5.9), cacat, lokasi, ketersediaan | P0 |
| F1.8 | Field yang tidak disebut ditandai **"Tidak disebut"**. Agent **tidak boleh mengarang.** | P0 |
| F1.9 | Layar review: edit, hapus, gabung, atau pisah draft sebelum terbit | P0 |
| F1.10 | Nomor HP/ID LINE/IG di teks **disamarkan sebelum dikirim ke LLM**, dihapus dari data publik, dan ditawarkan disimpan sebagai kontak privat | P0 |
| F1.11 | Fallback rule-based jika LLM gagal/timeout (> 10 dtk). Hasil ditandai "mode dasar". | P0 |
| F1.12 | Agent bertanya field wajib yang kosong lewat chip ("Jam berapa berangkatnya?"), bisa dilewati | P1 |
| F1.13 | Teks asli disimpan dan bisa dilihat pemiliknya ("Lihat pesan asli") | P0 |

### F2. Permintaan & routing (P0, inti produk)

| ID | Requirement | Prio |
|----|-------------|------|
| F2.1 | Peminta membuat permintaan dengan menulis bahasa bebas, paste dari WA, atau dari pencarian kosong ("Jadikan permintaan") | P0 |
| F2.2 | Saat terbit, permintaan **dirutekan** ke maks. 10 penyedia dengan layanan aktif yang cocok (kategori, area/rute, jadwal, kuota tersisa) | P0 |
| F2.3 | Penyedia yang cocok mendapat notifikasi in-app (realtime) dalam < 5 detik | P0 |
| F2.4 | Status permintaan: `open → offered → accepted → in_progress → done`, plus `cancelled` / `expired`. Setiap transisi diberi timestamp. | P0 |
| F2.5 | **Papan permintaan**: penyedia bisa menelusuri permintaan terbuka per kategori dan area, termasuk yang tidak dirutekan kepadanya | P0 |
| F2.6 | **Eskalasi**: permintaan tanpa tawaran setelah 2 jam diperluas ke area tetangga, dan peminta diberi tombol "Bagikan ke grup WA" | P1 |
| F2.7 | Masa berlaku: layanan berjadwal kedaluwarsa setelah waktu yang dibutuhkan lewat; permintaan barang 120 hari | P0 |
| F2.8 | Penawaran layanan/barang baru dicocokkan balik ke permintaan yang masih terbuka | P0 |
| F2.9 | Halaman publik permintaan `/r/[slug]` + "Salin untuk grup WA" (teks rapi + link) | P1 |

### F3. Antrian penyedia (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F3.1 | Layar **Antrian**: permintaan yang dirutekan ke saya, diurutkan berdasarkan waktu dibutuhkan | P0 |
| F3.2 | Aksi: **Kirim tawaran** (tarif, waktu, catatan) / **Tolak** / **Tandai dikerjakan** / **Selesai** | P0 |
| F3.3 | Layanan saya: aktif/jeda, kuota per jadwal (mis. jastip maks 15 order), sisa kuota terlihat | P0 (kuota P1) |
| F3.4 | Layanan otomatis berhenti menerima routing saat kuota penuh | P1 |
| F3.5 | Ringkasan penyedia: permintaan masuk, ditawar, diterima, selesai, median waktu respons saya | P1 |

### F4. Rekap order dari chat (P1)

| ID | Requirement | Prio |
|----|-------------|------|
| F4.1 | Penyedia paste chat berisi banyak order → tabel rekap: pemesan (panggilan/inisial, tanpa nomor), item, qty, harga, titik ambil, catatan | P1 |
| F4.2 | Revisi dan pembatalan di chat dikenali ("ganti jadi 2", "gajadi deh"). Order batal tidak ikut dihitung. | P1 |
| F4.3 | Order ambigu ("sama kayak kemarin") **tidak ditebak**, tapi masuk daftar "Perlu konfirmasi" | P1 |
| F4.4 | Total per item dan total keseluruhan; ekspor CSV + "Salin sebagai teks" untuk dikirim balik ke grup | P1 |
| F4.5 | Kutipan teks sumber per baris rekap (bisa diverifikasi penyedia) | P1 |

### F5. Pencarian & bandingkan (P0, pendukung)

| ID | Requirement | Prio |
|----|-------------|------|
| F5.1 | Satu search bar bahasa bebas (Indonesia/Inggris/campur, slang harga "150rb", "gocap") | P0 |
| F5.2 | Agent mengubah kueri → filter terstruktur, ditampilkan sebagai **chip yang bisa dihapus/diubah** | P0 |
| F5.3 | Full-text + fuzzy (typo) + fallback regex | P0 |
| F5.4 | Hasil kosong → CTA "Jadikan permintaan" (filter otomatis jadi isi permintaan) | P0 |
| F5.5 | Bandingkan 2–4 tawaran/penawaran berdampingan (tarif, jadwal, area, rekam jejak), dengan "Tidak disebut" tampil jelas | P1 |

### F6. Akun, kepercayaan & keamanan (P0)

Satu aturan untuk semua orang. Hak akses naik berdasarkan verifikasi dan rekam jejak, bukan status.

| Tingkat | Cara | Bisa |
|---|---|---|
| Tamu | (tanpa login) | Jelajah, cari, lihat permintaan publik |
| Akun | Login email OTP | Membuat permintaan (maks. 3 terbuka untuk akun baru) |
| **Nomor terverifikasi** | OTP SMS ke nomor HP | Menawarkan layanan, mengirim tawaran, menerima/membuka kontak |
| Berpengalaman | ≥ 3 layanan selesai dengan konfirmasi peminta | Batas harian dilonggarkan |
| **Dikenal komunitas** | Diakui koordinator ruang komunitas | Badge "Dikenal [nama komunitas]" + prioritas routing di komunitas itu |

| ID | Requirement | Prio |
|----|-------------|------|
| F6.1 | Login email OTP/magic link untuk semua orang, tanpa batasan domain | P0 |
| F6.2 | Verifikasi nomor HP via OTP SMS untuk menawarkan layanan dan membuka kontak | P1 (prototipe: 🧪 status verifikasi diisi lewat seed) |
| F6.3 | Jelajah dan cari bisa tanpa login | P0 |
| F6.4 | Kontak disembunyikan. Setelah tawaran diterima, kedua pihak mendapat tombol "Chat di WhatsApp" (`wa.me` dengan pesan prefilled yang menyebut permintaannya). | P0 |
| F6.5 | Profil publik penyedia hanya berisi: nama tampilan, area layanan, badge (nomor terverifikasi, dikenal komunitas), jumlah layanan selesai, dan % "akan merekomendasikan". **Tidak ada** label mahasiswa/non-mahasiswa, institusi, atau foto KTP. | P0 (badge komunitas P1) |
| F6.6 | Lapor (penipuan, barang terlarang, joki tugas/ujian, perilaku tidak aman). 3 laporan dari akun berbeda → penawaran dijeda menunggu tinjauan. | P1 |
| F6.7 | Setelah `done`: peminta konfirmasi "Selesai sesuai?" + "Akan merekomendasikan?" (ya/tidak) + catatan privat opsional; penyedia juga bisa memberi catatan untuk peminta. Hanya agregat yang tampil publik. | P1 |
| F6.8 | Batas: akun baru maks 3 permintaan terbuka dan 5 tawaran/hari; umum maks 30 penawaran aktif, 20 intake/jam | P1 |
| F6.9 | Panduan keamanan layanan tatap muka (tebengan, angkut, layanan di kamar/rumah): bertemu/menunggu di area bersama, bagikan detail ke teman, jangan transfer penuh di muka ke penyedia yang belum punya rekam jejak | P1 |

### F7. Ruang komunitas (P1)

| ID | Requirement | Prio |
|----|-------------|------|
| F7.1 | Koordinator membuat ruang komunitas (kos, RW, asrama, grup lingkungan) dengan area dan link undangan | P1 |
| F7.2 | Anggota yang bergabung lewat link bisa membuat permintaan "di komunitas ini". Penyedia yang diakui komunitas mendapat prioritas routing. | P1 |
| F7.3 | Koordinator mengakui ("kenal dan percaya") penyedia, dan bisa mencabut pengakuan itu | P1 |
| F7.4 | **Rekap permintaan harian untuk grup WA**: teks rapi berisi permintaan terbuka + link, siap disalin koordinator ke grup | P1 |
| F7.5 | **Dasbor komunitas**: permintaan per kategori dan per minggu, % tanpa tawaran, median waktu sampai tawaran pertama, kategori yang kekurangan penyedia. Hanya angka agregat. | P1 |

### F8. Notifikasi

| Kanal | Kapan | Prio |
|-------|-------|------|
| In-app (realtime badge + inbox) | Semua event | P0 |
| Web Push (PWA) | Permintaan masuk ke antrian, tawaran masuk, tawaran diterima | P1 |
| Email (digest) | Permintaan barang yang ter-match setelah > 7 hari | P2 |

### F9. Instrumentasi (P0)

Event yang dicatat (tabel `events`, tanpa isi pesan): `ingest_started`, `ingest_parsed`, `listing_published`, `request_created`, `request_routed`, `board_viewed`, `offer_sent`, `offer_accepted`, `request_done`, `request_expired`, `feedback_given`, `search_performed`, `search_zero_result`, `recap_created`, `community_digest_copied`. Dipakai untuk menghitung metrik §9.

### 5.9 Skala kondisi baku (barang)

| Nilai | Label UI | Contoh frasa sumber |
|-------|----------|---------------------|
| `new` | Baru | baru, segel, BNIB, belum dibuka |
| `like_new` | Seperti baru | mulus, 99%, jarang dipakai, like new |
| `good` | Baik | normal, pemakaian wajar, lecet halus pemakaian |
| `fair` | Cukup | ada lecet/penyok, ada minus, fungsi normal |
| `poor` | Perlu perbaikan | rusak sebagian, mati satu tombol, for parts |
| `unknown` | Tidak disebut | (tidak ada) |

Aturan: cacat yang disebut **selalu** dituliskan di `defects[]`, terpisah dari kondisi. Agent tidak boleh menaikkan kondisi di atas yang tersirat dari teks.

### 5.10 Taksonomi awal

**Jasa (utama):** Tebengan · Jastip & antar · Angkut barang/pindahan · Laundry · Bersih-bersih kamar/rumah · Servis elektronik & perbaikan kecil · Les/tutoring · Print & jilid · Jahit & permak · Lainnya
**Barang (oper barang):** Perabot kos · Peralatan kos · Elektronik kecil · Buku & alat belajar · Sepeda & transportasi · Lainnya
**Dilarang:** joki tugas/ujian/absen, obat keras, barang curian, akun/kredensial, jasa yang memerlukan izin profesi yang tidak dimiliki penyedia (mis. instalasi listrik besar/gas).

**Area pilot:** Ganesha/Tamansari · Dago · Cisitu/Lebak Gede · Sekeloa · Tubagus Ismail · Pelesiran · Cigadung · Jatinangor (Sayang/Cikuda/Hegarmanah) · COD fleksibel · Lainnya (teks bebas). Rute = pasangan area asal–tujuan.

## 6. User stories utama

1. Sebagai **admin jastip**, saya share pesan "OPEN JASTIP JUMAT, Jatinangor → Ganesha, slot 15" dari WA dan layanan saya langsung aktif dengan rute, jadwal, dan kuota, tanpa ketik ulang.
2. Sebagai **pemilik laundry**, saya paste pesan "Laundry kiloan 7rb/kg, antar-jemput Cisitu & Sekeloa, Senin–Sabtu" dan dikabari setiap ada penghuni kos di area itu yang butuh laundry.
3. Sebagai **peminta**, saya menulis "butuh tebengan ke Jatinangor Jumat jam 4, patungan bensin" dan dalam hitungan detik penyedia dengan rute itu dikabari. Saya tidak perlu posting di lima grup.
4. Sebagai **penyedia**, saya membuka Antrian, melihat 3 permintaan yang cocok, mengirim tawaran ke dua di antaranya, dan menandai selesai setelah dikerjakan.
5. Sebagai **admin jastip**, saya paste 40 chat order dan mendapat tabel rekap dengan total, serta daftar 3 order yang perlu saya konfirmasi ulang.
6. Sebagai **peminta**, saya bisa melihat bahwa penyedia ini nomornya terverifikasi, sudah menyelesaikan 12 layanan, dan dikenal oleh pengelola kos saya, tanpa perlu tahu dia mahasiswa atau bukan.
7. Sebagai **pengelola kos**, saya membuat ruang komunitas untuk penghuni, mengakui laundry dan tukang yang saya kenal, dan setiap pagi menyalin rekap permintaan terbuka ke grup WA penghuni.
8. Sebagai **peminta barang**, pencarian "rak buku Sekeloa" kosong. Saya jadikan permintaan, lalu dikabari saat bulan depan ada yang mengoper rak.

## 7. Acceptance criteria kunci (demo prototipe)

- **AC1** Pesan permintaan "butuh tebengan ke Jatinangor Jumat jam 4" menghasilkan permintaan dengan `kategori: tebengan`, `rute: * → Jatinangor`, `waktu: Jumat 16.00`, budget `Tidak disebut`.
- **AC2** Field yang tidak ada di teks bernilai `unknown`/`null`, dengan **0 halusinasi harga/tarif** pada golden set.
- **AC3** Nomor HP di teks tidak muncul di data publik mana pun **dan tidak terkirim ke LLM**.
- **AC4** Permintaan yang terbit memunculkan notifikasi di Antrian penyedia yang cocok dalam < 5 detik, dan **tidak** muncul di penyedia yang area/kategorinya tidak cocok.
- **AC5** Alur `open → offered → accepted → done` berjalan end-to-end dengan timestamp tercatat di setiap transisi.
- **AC6** LLM dimatikan (`AGENT_DISABLED=1`) → intake, routing, dan pencarian tetap berjalan via fallback.
- **AC7** Akun tanpa nomor terverifikasi tidak bisa mengirim tawaran atau membuka kontak (diuji di level RLS, bukan hanya UI).
- **AC8** Tidak ada field, label, atau filter berbasis status mahasiswa/institusi di UI maupun skema publik.
- **AC9** (P1) Rekap 30 order golden set: split ≥ 95%, qty dan harga ≥ 95%, order batal tidak terhitung, order ambigu masuk "Perlu konfirmasi".

## 8. Arah UX & visual

- **Mobile-first** (mayoritas pengguna datang dari WA di HP). Bottom nav: **Jelajah · Permintaan · + Oper** (tombol tengah) **· Antrian · Saya**. Tab Antrian muncul jika user punya layanan aktif.
- **Identitas:** "Oper" berarti mengoper permintaan ke orang yang bisa membantu. Nada ramah, Bahasa Indonesia sehari-hari yang sopan untuk semua umur.
- **Inklusif:** teks sederhana tanpa istilah kampus. Ukuran huruf dasar ≥ 16px. Alur tawaran bisa diselesaikan dalam ≤ 3 ketukan, karena sebagian penyedia tidak terbiasa dengan aplikasi baru.
- **Warna:** satu aksen hangat (oranye-koral) + netral. Status permintaan dibedakan ikon + label + warna, tidak hanya warna.
- **Kartu permintaan:** kebutuhan, waktu dibutuhkan (besar), area/rute, budget, badge status, umur permintaan. Field unknown tampil sebagai chip garis putus-putus "Tidak disebut".
- **Momen kunci demo:** permintaan diterbitkan di HP peminta, lalu dalam hitungan detik kartu yang sama muncul di Antrian penyedia di layar lain.
- Komponen: shadcn/ui + Tailwind, font Plus Jakarta Sans/Inter, skeleton loading dengan teks progres ("Memisahkan 5 order…").
- Aksesibilitas: kontras AA, target sentuh ≥ 44px.

## 9. Metrik keberhasilan

Uji lapangan 7–15 Des dengan **15 peminta + 6 penyedia (≥ 3 bukan mahasiswa) + 1 koordinator komunitas**. Protokol ada di [TODO §B](TODO.md#b-uji-awal--uji-lapangan).

| Metrik | Definisi | Pembanding | Target |
|--------|----------|------------|--------|
| **Time to first offer** | Menit dari permintaan dibuat sampai tawaran pertama | Median jeda balasan di grup WA (hasil hitungan chat) | ≤ 50% dari grup WA |
| **Fulfilment rate** | % permintaan yang mencapai `accepted` dalam 24 jam | % permintaan grup WA yang dapat balasan publik | ≥ +20 poin |
| **Recap time & error** | Waktu dan jumlah error merekap 30 order | Rekap manual ke spreadsheet/buku | Waktu ≤ 40%, error ≤ 1 |
| **Provider time to publish** | Detik dari share/paste sampai layanan aktif | (tanpa pembanding) | Median ≤ 60 dtk |
| **Extraction accuracy** | Akurasi per-field pada golden set 40 pesan | (tanpa pembanding) | Tarif/harga ≥ 95%, split ≥ 95%, 0 halusinasi |
| **SUS** | System Usability Scale (penyedia & peminta terpisah) | (tanpa pembanding) | ≥ 75; selisih penyedia mahasiswa vs non-mahasiswa ≤ 10 poin (cek inklusivitas, dicatat hanya untuk analisis riset) |

Metrik pasca-pilot: penyedia aktif per area per minggu, permintaan/minggu, % permintaan tanpa tawaran, median time to first offer per kategori, % layanan selesai dengan "akan merekomendasikan".

## 10. Asumsi & risiko

| Risiko | Mitigasi |
|--------|----------|
| Penyedia tidak membuka Oper dan tetap di WA | Manfaat langsung di hari pertama (rekap + antrian) tanpa perlu efek jaringan; notifikasi berisi ringkasan yang bisa di-copy ke WA; rekap harian komunitas membawa permintaan kembali ke grup |
| Volume awal rendah (cold start) | Intake memakai pesan yang **sudah ada** (biaya posting ≈ 0); mulai dari 1–2 ruang komunitas (kos/RW); link permintaan disebar ke grup = loop akuisisi |
| **Tanpa gerbang email kampus, risiko akun palsu/penipuan naik** | Nomor terverifikasi untuk menawarkan jasa; batas akun baru; kontak baru terbuka setelah tawaran diterima; rekam jejak layanan selesai; pengakuan komunitas; lapor + jeda otomatis |
| Layanan tatap muka berisiko (tebengan, angkut, layanan di kamar/rumah) | Panduan keamanan, rekam jejak terlihat, badge komunitas, lapor, riwayat permintaan tersimpan |
| Penyedia non-mahasiswa kesulitan memakai aplikasi | Alur ≤ 3 ketukan, bahasa sederhana, intake dari pesan WA yang biasa mereka tulis; uji SUS terpisah |
| LLM salah ekstrak/halusinasi | Skema strict + validasi Zod + cek silang angka ke teks sumber + review sebelum terbit + golden set eval |
| Biaya/latensi LLM dan SMS OTP | Model kecil, 1 call per intake, fallback rule-based; OTP SMS hanya untuk penyedia (sekali per akun) |
| Joki tugas menyamar sebagai "les" | Kata kunci terlarang + moderasi + kebijakan tertulis |
| Kepatuhan perlindungan data (UU PDP No. 27/2022) | Minimisasi data (tanpa KTP), persetujuan eksplisit, retensi terbatas, hak hapus akun, lihat §12 |
| Share target tidak ada di iOS | Tombol "Tempel dari clipboard" |

### Keberlanjutan
- **Operator pilot:** 1–2 komunitas nyata (pengelola kos, RW, atau grup jastip) sebagai mitra awal. Calon mitra dicari lewat wawancara.
- **Biaya operasional:** model mini (±1–2K token per intake) + OTP SMS untuk penyedia + Supabase dan Vercel free tier. Estimasi per 1.000 intake dan per 100 penyedia ada di [TODO C11](TODO.md#c-kode-prototipe).
- **Model pendanaan setelah pilot (hipotesis, belum diuji):** gratis untuk peminta. Pilihan yang akan diuji: fitur rekap/antrian lanjutan berbayar kecil untuk penyedia volume tinggi, atau sponsor ruang komunitas oleh pengelola kos. Komisi transaksi tidak dipilih karena Oper tidak memproses pembayaran.
- **Musim puncak:** awal semester (tebengan, les, laundry) dan akhir semester (angkut pindahan, oper barang).
- **Replikasi:** kategori dan area dapat dikonfigurasi untuk lingkungan lain. Ruang komunitas bisa dibuat siapa saja.

## 11. Ruang lingkup rilis & status

| Rilis | Tanggal | Isi |
|-------|---------|-----|
| **Prototipe** | 30 Nov 2026 | F1 (P0), F2 (P0), F3 (P0), F5 (P0), F6 (P0), F9, seed data |
| **Uji lapangan** | 7–15 Des 2026 | F1.2, F1.12, F2.6, F2.9, F4, F5.5, F6.2, F6.6–F6.9, F7.1–F7.4, Web Push, uji lapangan |
| **Final Day** | 16 Des 2026 | Lihat daftar tugas Final Day di [ROADMAP](ROADMAP.md#m3--final-day-16-des) |
| **v2** | 2027 | Bot WA/Telegram, embedding search, multi-kota, verifikasi identitas opsional yang patuh UU PDP, mode pindahan bundling |

**Status fitur (diperbarui setiap hari):**

| Fitur | Status |
|---|---|
| F1 Intake paste → draft → terbit | 🗓 Rencana |
| F1.2 Share target Android | 🗓 Rencana |
| F2 Permintaan + routing + status + papan permintaan | 🗓 Rencana |
| F3 Antrian penyedia | 🗓 Rencana |
| F4 Rekap order | 🗓 Rencana |
| F5 Pencarian + chip filter | 🗓 Rencana |
| F6 Login + tingkat kepercayaan + kontak privat | 🗓 Rencana |
| F7 Ruang komunitas + rekap harian + dasbor | 🗓 Rencana |

*(Ganti ke ✅ Jalan / 🧪 Simulasi sesuai kenyataan. Jangan menandai ✅ untuk fitur yang hanya berupa mockup.)*

## 12. Privasi, kepatuhan & etika

- Mengikuti prinsip **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi**: minimisasi data, persetujuan eksplisit, tujuan jelas, retensi terbatas, dan hak pengguna untuk melihat serta menghapus datanya.
- Oper hanya memproses pesan yang **di-share oleh pemiliknya**. Tidak ada scraping grup WA atau media sosial. Data dari grup/media sosial untuk riset hanya dihitung agregat dan tidak dimasukkan ke aplikasi.
- Nomor HP, ID LINE, dan IG **disamarkan sebelum teks dikirim ke LLM**. Email dan kontak tidak pernah dikirim ke LLM.
- **Tidak mengumpulkan** KTP, status mahasiswa, institusi, alamat lengkap, atau lokasi real-time. Area cukup di tingkat lingkungan (mis. "Sekeloa").
- Teks yang di-share bisa memuat data orang lain (mis. nama pemesan di chat order). Rekap hanya menyimpan panggilan/inisial, tanpa nomor, dan bersifat privat milik penyedia.
- Catatan setelah layanan bersifat privat. Hanya agregat (jumlah selesai, % merekomendasikan) yang tampil.
- Dasbor komunitas hanya menampilkan angka agregat.
- Retensi: teks asli 180 hari, permintaan selesai dianonimkan 90 hari setelah ditutup, rekap order 30 hari, event analitik tanpa isi pesan.

| Data | Sumber | Disimpan | Akses | Retensi |
|---|---|---|---|---|
| Teks pesan asli | Di-share pemiliknya | `raw_posts` (kontak tersamar) | Pemilik | 180 hari |
| Penawaran & permintaan | Hasil ekstraksi + review | `listings`, `requests` | Publik (kolom aman) | Sampai ditutup + 90 hari |
| Tawaran penyedia | Penyedia | `offers` | Peminta & penyedia terkait | Ikut permintaan |
| Rekap order | Chat yang di-paste penyedia | `order_batches`, `order_lines` | **Pemilik saja** | 30 hari |
| Konfirmasi & catatan layanan | Kedua pihak | `feedback` | Penulis + penerima; publik hanya agregat | Sampai akun dihapus |
| Kontak (WA/LINE/IG) | Dideteksi dari teks / input | `private_contacts` (RLS) | Pemilik + pihak dengan tawaran diterima | Sampai akun dihapus |
| Nomor HP terverifikasi | OTP SMS | Supabase Auth | Sistem | Sampai akun dihapus |
| Email | Login OTP | Supabase Auth | Sistem | Sampai akun dihapus |
| Keanggotaan komunitas & pengakuan | Koordinator/anggota | `communities`, `community_members`, `vouches` | Anggota komunitas | Sampai dicabut |
| Event analitik | Aplikasi | `events` (tanpa isi pesan) | Tim (agregat) | Selama pilot |
| Data riset (survei, wawancara, hitungan chat) | Responden dengan persetujuan | Sheet tim, anonim | Tim | Dihapus setelah kompetisi |

## 13. Referensi

[1] Williams, I., & Powell, L. (2019). Sustainable resource management in higher education institutions: Shift your stuff. *Detritus*, 6, 11–24. https://doi.org/10.31025/2611-4135/2019.13813
[2] Amania, N. A., & Erzed, N. (2025). Rancang Bangun Sistem Dagang Online untuk Transaksi Jual Beli di Lingkungan Universitas Esa Unggul – Kampus Bekasi. *JATI*, 9(6).
[3] Safitri, I. M., & Kurniadi, D. (2024). Rancang Bangun Aplikasi Jual-Beli Barang Secondhand di Komunitas UNP (SecondApps) Berbasis Android. *JATI*, 8(3).
[4] Preloved.U. Campus preloved marketplace project. GitHub. https://github.com/Buckets10/Preloved.U
[5] APJII. (2024). Survei Penetrasi Internet Indonesia 2024. https://survei.apjii.or.id/
[6] Badan Pusat Statistik. (2023). Keadaan Angkatan Kerja di Indonesia Agustus 2023. https://www.bps.go.id/
[7] Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.

**Bahan latar internal:** sebagian anggota tim sebelumnya menyusun dokumen rencana proyek mata kuliah tentang platform jasa umum (ZonaUang, 2025). Dokumen itu hanya dipakai sebagai bahan bacaan latar dan pelajaran risiko. Oper bukan kelanjutan atau kemasan ulang proyek tersebut. Konsep, desain, dan kode Oper dibuat baru untuk STACK 2026. Catatan ini perlu dicantumkan di bagian deklarasi proposal.
