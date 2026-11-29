# PRD: Oper

> Mengubah permintaan layanan yang tenggelam di chat WhatsApp menjadi alur layanan yang terlacak, untuk penyedia jasa kecil di sekitar kampus dan komunitas yang mengoordinasikannya.
>
> Tim: Gedagedigedagedahack · **Case 2: Stronger Communities and Everyday Services** · Pilot: komunitas sekitar ITB (Ganesha, Jatinangor, dan area kos sekitarnya)
> Status dokumen: v2.0 (29 Nov 2026) · Pemilik: tim produk
> Perubahan dari v1.0: fokus dipindah dari "bursa yang bisa dicari" ke **alur permintaan layanan** (intake → routing → antrian → selesai). Barang preloved tetap didukung sebagai salah satu jenis layanan.

---

## 1. Ringkasan

Di sekitar kampus, banyak layanan sehari-hari dijalankan lewat grup WhatsApp: jastip makanan, tebengan Ganesha–Jatinangor, angkut pindahan kos, les, print dan jilid, sampai oper barang bekas saat pindahan. Penyedianya mahasiswa atau usaha kecil sekitar kampus. Mereka tidak punya alat operasional. Permintaan masuk lewat banyak grup dan japri, tenggelam dalam hitungan jam, lalu direkap tangan ke notes atau spreadsheet.

Oper menambahkan **lapisan layanan** di atas WhatsApp:
1. **Intake.** Pesan yang sudah ada (penawaran, permintaan, atau chat berisi banyak order) di-share satu ketuk atau di-paste. AI agent merapikannya jadi data terstruktur dan menandai yang tidak disebut sebagai "Tidak disebut" tanpa mengarang.
2. **Routing.** Permintaan dikirim ke penyedia yang kategori, area/rute, jadwal, dan kuotanya cocok.
3. **Antrian & status.** Penyedia melihat antrian, mengirim tawaran, menerima, dan menandai selesai. Setiap permintaan punya status dan waktu tercatat.
4. **Rekap.** Chat order yang berantakan berubah jadi tabel rekap lengkap dengan total dan daftar order yang ambigu.

Oper **tidak menggantikan grup WA.** Grup tetap jadi tempat jangkauan. Oper menjadi meja layanan, antrian, dan catatannya.

## 2. Masalah

| # | Masalah | Siapa yang terdampak | Akibat |
|---|---------|----------------------|--------|
| M1 | **Permintaan hilang.** Permintaan diposting di banyak grup, story, dan akun X, lalu tenggelam. Tidak ada yang tahu apakah sudah dijawab. | Peminta | Respons lambat, posting ulang berkali-kali, batal |
| M2 | **Rekap manual rawan salah.** Penyedia menyalin order dari chat ke notes/spreadsheet. Ada revisi, "sama kayak kemarin", dan order batal. | Penyedia | Order terlewat, qty/harga salah, dobel booking |
| M3 | **Tidak tahu harus ke siapa.** Penyedia tersebar di banyak grup tanpa info rute, jadwal, dan tarif yang seragam. | Peminta & penyedia | Permintaan tidak bertemu penyedia yang sebenarnya tersedia |
| M4 | **Kebutuhan musiman tidak sinkron.** Saat pindahan akhir semester, barang dijual buru-buru, sementara peminta barang yang sama datang berbulan-bulan kemudian. | Peminta, komunitas | Barang terbuang atau dijual murah ke luar kampus |
| M5 | **Alat yang ada minta pindah platform.** Marketplace kampus sebelumnya minta posting ulang di aplikasi baru. | Penyedia | Adopsi rendah, data kosong |

Pemetaan ke hasil yang dituju Case 2:

| Hasil Case 2 | Masalah | Indikator Oper |
|---|---|---|
| **Faster responses** | M1, M3 | Waktu sampai tawaran pertama, % permintaan terpenuhi |
| **Fewer errors** | M2 | Error rekap order (salah item/qty/harga, terlewat, batal ikut terhitung) |
| **Easier access to services** | M3, M4, M5 | Jumlah tempat yang dicek peminta, waktu penyedia untuk mengumumkan layanan |

### 2.1 Bukti

**Dari literatur:**
- Kampus menghasilkan banyak barang layak pakai saat mahasiswa pindahan, sehingga muncul skema reuse akhir semester [1].
- Di Universitas Esa Unggul, barang bekas dipromosikan lewat media sosial pribadi dengan jangkauan terbatas, sehingga mahasiswa lain sulit menemukannya [2].
- Di Universitas Negeri Padang, 17 dari 21 mahasiswa yang diwawancara memilih menjual barang sebelum pulang, sementara banyak mahasiswa baru tidak tahu barang itu dijual murah [3].

**Dari lapangan (ITB):** sedang dikumpulkan, dengan protokol di [TODO §A](TODO.md#a-riset--bukti-lapangan):
- Hitungan permintaan di 2–3 grup WA dan X selama 30 hari: volume, % tanpa balasan publik, median jeda balasan, % diposting ulang.
- Wawancara 5 penyedia: cara mencatat order, waktu rekap, insiden salah catat.
- Survei peminta (n ≥ 30): jumlah tempat yang dicek, waktu tunggu respons, pernah menyerah atau tidak.

> Bagian ini **wajib diperbarui dengan angka nyata** sebelum proposal dikirim. Angka yang belum diukur tidak boleh ditulis.

### 2.2 Alternatif yang ada

| Alternatif | Intake dari chat | Status/antrian | Routing ke penyedia | Rekap otomatis | Jangkauan komunitas | Kelebihan nyata |
|---|---|---|---|---|---|---|
| Grup WA biasa | – | – | – | – | ✅ | Semua orang sudah di sana |
| X / menfess kampus | – | – | – | – | ✅ | Jangkauan lintas angkatan |
| WhatsApp Business (katalog, label) | sebagian | label manual | – | – | ✅ | Gratis, familier |
| Google Form + Spreadsheet | – (isi ulang) | manual | – | sebagian | – | Fleksibel |
| Bot Telegram jastip | – | sebagian | – | sebagian | sedang | Otomatis |
| Carousell / FB Marketplace | – | – | – | – | rendah | Fitur jual-beli lengkap |
| Marketplace kampus [2][3][4] | – (posting ulang) | – | – | – | rendah | Khusus kampus |
| **Oper** | ✅ | ✅ | ✅ | ✅ | ✅ (menempel di WA) | – |

*(Tabel ini diverifikasi dengan mencoba tiap alternatif langsung, lihat [TODO A4](TODO.md#a4-analisis-alternatif).)*

## 3. Tujuan & non-tujuan

**Tujuan**
- G1: Penyedia bisa mengumumkan layanan dari pesan WA yang sudah ada dalam **< 60 detik**.
- G2: Permintaan yang cocok sampai ke penyedia dalam **< 5 detik** setelah terbit, dan peminta mendapat tawaran pertama **lebih cepat** dibanding posting di grup WA.
- G3: Rekap 30 order dari chat **lebih cepat dan dengan error lebih sedikit** dibanding rekap manual.
- G4: Setiap permintaan punya status yang jelas dan tidak ada yang "menggantung" tanpa diketahui.
- G5: Aman. Hanya email kampus yang bisa posting, dan kontak hanya tampil atas persetujuan.

**Non-tujuan (v1)**
- Pembayaran, escrow, ongkir, rating/review.
- Chat in-app (komunikasi tetap di WhatsApp lewat deep link).
- Multi-kampus (arsitektur siap, pilot hanya ITB).
- Scraping otomatis grup WA/X (melanggar ToS dan privasi, lihat §12).
- Pelacakan lokasi real-time penyedia.

## 4. Pengguna & persona

Urutan prioritas pengguna:
1. **Penyedia jasa kecil** (pengguna yang mengelola layanan): admin jastip, penyedia tebengan, jasa angkut, tutor, usaha print/fotokopi/laundry sekitar kampus. Bisa mahasiswa atau UMKM.
2. **Peminta layanan**: mahasiswa dan warga sekitar kampus.
3. **Koordinator komunitas**: pengurus asrama, himpunan, atau unit yang menjalankan program bersama (mis. "Oper sebelum pulang").

> Persona di bawah adalah **hipotesis awal**. Persona akan direvisi dari hasil wawancara penyedia ([TODO A2](TODO.md#a2-wawancara-penyedia)).

| Persona | Deskripsi | Kebutuhan utama |
|---------|-----------|-----------------|
| **Dimas, admin jastip** | Buka jastip makanan Jatinangor–Ganesha 3×/minggu, 30–50 order per batch dari 2 grup + japri. Merekap order di notes HP. | Rekap tanpa salah, tahu kuota tersisa, tidak ada order terlewat |
| **Raka, penyedia tebengan & angkut** | Pulang-pergi Ganesha–Jatinangor Jumat sore, punya mobil bak untuk angkut pindahan musiman. | Dikabari saat ada yang butuh rute dan waktu yang sama; tidak di-spam |
| **Sari, peminta** | Butuh tebengan ke Jatinangor Jumat sore dan bantu angkut lemari saat pindah kos. | Tulis permintaan sekali, dapat tawaran cepat, tidak perlu keliling grup |
| **Kak Wulan, koordinator asrama** | Menjalankan program oper barang saat pindahan akhir semester. | Tahu permintaan apa yang belum terlayani, dengan rekap inventaris yang tidak manual |

Cakupan pilot: **jasa umum** (tebengan, jastip, angkut pindahan, les, print/jilid) dan **oper barang** (peralatan kuliah, perabot kos).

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
| F2.5 | **Eskalasi**: permintaan tanpa tawaran setelah 2 jam diperluas ke area tetangga, dan peminta diberi tombol "Bagikan ke grup WA" | P1 |
| F2.6 | Masa berlaku: layanan berjadwal kedaluwarsa setelah waktu yang dibutuhkan lewat; permintaan barang 120 hari (melewati libur semester) | P0 |
| F2.7 | Penawaran layanan/barang baru dicocokkan balik ke permintaan yang masih terbuka | P0 |
| F2.8 | Halaman publik permintaan `/r/[slug]` + "Salin untuk grup WA" (teks rapi + link) | P1 |

### F3. Antrian penyedia (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F3.1 | Layar **Antrian**: permintaan yang dirutekan ke saya, diurutkan berdasarkan waktu dibutuhkan | P0 |
| F3.2 | Aksi: **Kirim tawaran** (tarif, waktu, catatan) / **Tolak** / **Tandai dikerjakan** / **Selesai** | P0 |
| F3.3 | Layanan saya: aktif/jeda, kuota per jadwal (mis. jastip maks 15 order), sisa kuota terlihat | P0 (kuota P1) |
| F3.4 | Layanan otomatis berhenti menerima routing saat kuota penuh | P1 |
| F3.5 | Ringkasan harian: permintaan masuk, ditawar, diterima, selesai | P1 |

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
| F5.5 | Bandingkan 2–4 penawaran berdampingan (tarif, jadwal, area, kondisi), dengan "Tidak disebut" tampil jelas | P1 |

### F6. Akun, kontak, keamanan (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F6.1 | Login email OTP/magic link. **Posting, tawaran, dan permintaan kontak** hanya untuk domain kampus (`@mahasiswa.itb.ac.id`, `@itb.ac.id`, dapat dikonfigurasi). | P0 |
| F6.2 | Jelajah dan cari bisa tanpa login | P0 |
| F6.3 | Kontak disembunyikan. Setelah tawaran diterima atau kontak disetujui, kedua pihak mendapat tombol "Chat di WhatsApp" (`wa.me` dengan pesan prefilled yang menyebut permintaannya). | P0 |
| F6.4 | Lapor (penipuan, barang terlarang, joki tugas/ujian, perilaku tidak aman) | P1 |
| F6.5 | Batas: maks 30 penawaran aktif, 10 permintaan terbuka, 20 intake/jam per user | P1 |
| F6.6 | Panduan keamanan untuk layanan tatap muka (tebengan/angkut): bertemu di titik ramai, bagikan detail perjalanan ke teman | P1 |

### F7. Dasbor komunitas (P1)

- Untuk koordinator yang ditunjuk: jumlah permintaan per kategori dan per minggu, % tanpa tawaran, median waktu sampai tawaran pertama, kategori yang kekurangan penyedia.
- Hanya angka agregat. Tidak ada nama, kontak, atau isi pesan.

### F8. Notifikasi

| Kanal | Kapan | Prio |
|-------|-------|------|
| In-app (realtime badge + inbox) | Semua event | P0 |
| Web Push (PWA) | Permintaan masuk ke antrian, tawaran masuk, tawaran diterima | P1 |
| Email (digest) | Permintaan barang yang ter-match setelah > 7 hari (user mungkin tidak membuka aplikasi) | P2 |

### F9. Instrumentasi (P0)

Event yang dicatat (tabel `events`, tanpa isi pesan): `ingest_started`, `ingest_parsed`, `listing_published`, `request_created`, `request_routed`, `offer_sent`, `offer_accepted`, `request_done`, `request_expired`, `search_performed`, `search_zero_result`, `recap_created`. Dipakai untuk menghitung metrik §9.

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

**Jasa (utama):** Tebengan · Jastip · Angkut barang/pindahan · Les/tutoring · Print & jilid · Laundry · Lainnya
**Barang (oper barang):** Kalkulator & elektronik kuliah · Buku & diktat · Alat lab & gambar · Perabot kos · Peralatan kos · Sepeda & transportasi · Lainnya
**Dilarang:** joki tugas/ujian/absen, obat keras, barang curian, akun/kredensial.

**Area (ITB):** Kampus Ganesha · Kampus Jatinangor · Kampus Cirebon · Dago · Cisitu · Sekeloa · Tubagus Ismail · Pelesiran · Tamansari · Cigadung · Jatinangor (Sayang/Cikuda/Hegarmanah) · COD fleksibel · Lainnya (teks bebas). Rute = pasangan area asal–tujuan.

## 6. User stories utama

1. Sebagai **admin jastip**, saya share pesan "OPEN JASTIP JUMAT, Jatinangor → Ganesha, slot 15" dari WA dan layanan saya langsung aktif dengan rute, jadwal, dan kuota, tanpa ketik ulang.
2. Sebagai **peminta**, saya menulis "butuh tebengan ke Jatinangor Jumat jam 4, patungan bensin" dan dalam hitungan detik penyedia dengan rute itu dikabari. Saya tidak perlu posting di lima grup.
3. Sebagai **penyedia**, saya membuka Antrian, melihat 3 permintaan yang cocok dengan rute saya, mengirim tawaran ke dua di antaranya, dan menandai selesai setelah perjalanan.
4. Sebagai **admin jastip**, saya paste 40 chat order dan mendapat tabel rekap dengan total, serta daftar 3 order yang perlu saya konfirmasi ulang.
5. Sebagai **peminta**, nomor WA saya tidak tampil publik dan hanya terlihat oleh penyedia yang tawarannya saya terima.
6. Sebagai **peminta barang**, pencarian "rak buku kos Sekeloa" kosong. Saya jadikan permintaan, lalu dikabari saat bulan depan ada yang mengoper rak.
7. Sebagai **koordinator asrama**, saya melihat bahwa permintaan angkut pindahan minggu ini 60% belum dapat tawaran, lalu merekrut relawan tambahan.

## 7. Acceptance criteria kunci (demo prototipe)

- **AC1** Pesan permintaan "butuh tebengan ke Jatinangor Jumat jam 4" menghasilkan permintaan dengan `kategori: tebengan`, `rute: * → Jatinangor`, `waktu: Jumat 16.00`, budget `Tidak disebut`.
- **AC2** Field yang tidak ada di teks bernilai `unknown`/`null`, dengan **0 halusinasi harga/tarif** pada golden set.
- **AC3** Nomor HP di teks tidak muncul di data publik mana pun **dan tidak terkirim ke LLM**.
- **AC4** Permintaan yang terbit memunculkan notifikasi di Antrian penyedia yang cocok dalam < 5 detik, dan **tidak** muncul di penyedia yang rute/kategorinya tidak cocok.
- **AC5** Alur `open → offered → accepted → done` berjalan end-to-end dengan timestamp tercatat di setiap transisi.
- **AC6** LLM dimatikan (`AGENT_DISABLED=1`) → intake, routing, dan pencarian tetap berjalan via fallback.
- **AC7** Login dengan email non-kampus tidak bisa membuat permintaan/penawaran (diuji di level RLS, bukan hanya UI).
- **AC8** (P1) Rekap 30 order golden set: split ≥ 95%, qty dan harga ≥ 95%, order batal tidak terhitung, order ambigu masuk "Perlu konfirmasi".

## 8. Arah UX & visual

- **Mobile-first** (mayoritas pengguna datang dari WA di HP). Bottom nav: **Jelajah · Permintaan · + Oper** (tombol tengah) **· Antrian · Saya**. Tab Antrian hanya muncul jika user punya layanan aktif.
- **Identitas:** "Oper" berarti mengoper permintaan ke orang yang bisa membantu. Nada ramah, Bahasa Indonesia santai-sopan.
- **Warna:** satu aksen hangat (oranye-koral) + netral. Status permintaan dibedakan ikon + label + warna, tidak hanya warna.
- **Kartu permintaan:** kebutuhan, waktu dibutuhkan (besar), rute/area, budget, badge status, umur permintaan. Field unknown tampil sebagai chip garis putus-putus "Tidak disebut".
- **Momen kunci demo:** permintaan diterbitkan di HP peminta, lalu dalam hitungan detik kartu yang sama muncul di Antrian penyedia di layar lain.
- Komponen: shadcn/ui + Tailwind, font Plus Jakarta Sans/Inter, skeleton loading dengan teks progres ("Memisahkan 5 order…").
- Aksesibilitas: kontras AA, target sentuh ≥ 44px.

## 9. Metrik keberhasilan

Uji lapangan 7–15 Des dengan **15 peminta + 5 penyedia** (protokol di [TODO §B](TODO.md#b-uji-awal--uji-lapangan)):

| Metrik | Definisi | Pembanding | Target |
|--------|----------|------------|--------|
| **Time to first offer** | Menit dari permintaan dibuat sampai tawaran pertama | Median jeda balasan di grup WA (hasil hitungan chat) | ≤ 50% dari grup WA |
| **Fulfilment rate** | % permintaan yang mencapai `accepted` dalam 24 jam | % permintaan grup WA yang dapat balasan publik | ≥ +20 poin |
| **Recap time & error** | Waktu dan jumlah error merekap 30 order | Rekap manual ke spreadsheet | Waktu ≤ 40%, error ≤ 1 |
| **Provider time to publish** | Detik dari share/paste sampai layanan aktif | (tanpa pembanding) | Median ≤ 60 dtk |
| **Extraction accuracy** | Akurasi per-field pada golden set 40 pesan | (tanpa pembanding) | Tarif/harga ≥ 95%, split ≥ 95%, 0 halusinasi |
| **SUS** | System Usability Scale (penyedia & peminta terpisah) | (tanpa pembanding) | ≥ 75 |

Metrik pasca-pilot: penyedia aktif/minggu, permintaan/minggu, % permintaan tanpa tawaran, median time to first offer per kategori.

## 10. Asumsi & risiko

| Risiko | Mitigasi |
|--------|----------|
| Penyedia tidak membuka Oper dan tetap di WA | Manfaat langsung di hari pertama (rekap + antrian) tanpa perlu efek jaringan; notifikasi berisi ringkasan yang bisa di-copy ke WA; Web Push |
| Volume awal rendah (cold start) | Intake memakai pesan yang **sudah ada** (biaya posting ≈ 0); mulai dari 1 komunitas operator; link permintaan disebar ke grup = loop akuisisi |
| LLM salah ekstrak/halusinasi | Skema strict + validasi Zod + cek silang angka ke teks sumber + review sebelum terbit + golden set eval |
| Biaya/latensi LLM | Model kecil, 1 call per intake, cache parse search, fallback rule-based |
| Spam/permintaan palsu | Email kampus wajib, rate limit, lapor |
| Layanan tatap muka berisiko (tebengan, angkut) | Profil terverifikasi email kampus, panduan keamanan, tombol lapor, riwayat permintaan |
| Joki tugas menyamar sebagai "les" | Kata kunci terlarang + moderasi + kebijakan tertulis |
| Share target tidak ada di iOS | Tombol "Tempel dari clipboard" |
| Email OTP lambat/terbatas | SMTP kustom (Resend); akun demo seed |
| Privasi data | Lihat §12 |

### Keberlanjutan
- **Operator pilot:** satu komunitas nyata (grup jastip/asrama/himpunan) sebagai mitra awal. Calon mitra dicari lewat wawancara penyedia.
- **Biaya operasional:** model mini (±1–2K token per intake) + Supabase dan Vercel free tier. Estimasi biaya per 1.000 intake dihitung di [TODO C](TODO.md#c-kode-prototipe).
- **Musim puncak:** awal semester (tebengan, les) dan akhir semester (angkut pindahan, oper barang).
- **Replikasi:** kategori, area, dan domain email dapat dikonfigurasi untuk kampus lain.

## 11. Ruang lingkup rilis & status

| Rilis | Tanggal | Isi |
|-------|---------|-----|
| **Prototipe** | 30 Nov 2026 | F1 (P0), F2 (P0), F3 (P0), F5 (P0), F6 (P0), F9, seed data |
| **Uji lapangan** | 7–15 Des 2026 | F1.2, F1.12, F2.5, F2.8, F4, F5.5, F6.4–F6.6, Web Push, uji 15 peminta + 5 penyedia |
| **Final Day** | 16 Des 2026 | Lihat daftar tugas Final Day di [ROADMAP](ROADMAP.md#m3--final-day-16-des) |
| **v2** | 2027 | Bot WA/Telegram, embedding search, multi-kampus, reputasi penyedia, mode pindahan bundling |

**Status fitur (diperbarui setiap hari):**

| Fitur | Status |
|---|---|
| F1 Intake paste → draft → terbit | 🗓 Rencana |
| F1.2 Share target Android | 🗓 Rencana |
| F2 Permintaan + routing + status | 🗓 Rencana |
| F3 Antrian penyedia | 🗓 Rencana |
| F4 Rekap order | 🗓 Rencana |
| F5 Pencarian + chip filter | 🗓 Rencana |
| F6 Login email kampus + kontak privat | 🗓 Rencana |
| F7 Dasbor komunitas | 🗓 Rencana |

*(Ganti ke ✅ Jalan / 🧪 Simulasi sesuai kenyataan. Jangan menandai ✅ untuk fitur yang hanya berupa mockup.)*

## 12. Privasi, kepatuhan & etika

- Oper hanya memproses pesan yang **di-share oleh pemiliknya**. Tidak ada scraping grup WA/X. Data dari grup/X untuk riset hanya dihitung agregat dan tidak dimasukkan ke aplikasi.
- Nomor HP, ID LINE, dan IG **disamarkan sebelum teks dikirim ke LLM**. Email dan kontak tidak pernah dikirim ke LLM.
- Teks yang di-share bisa memuat data orang lain (mis. nama pemesan di chat order). Rekap hanya menyimpan panggilan/inisial, tanpa nomor, dan rekap bersifat privat milik penyedia.
- Dasbor komunitas hanya menampilkan angka agregat.
- Retensi: teks asli 180 hari, permintaan selesai 90 hari setelah ditutup, event analitik tanpa isi pesan.
- Persetujuan eksplisit saat daftar: data publik vs privat, dan data uji dipakai untuk riset anonim.

| Data | Sumber | Disimpan | Akses | Retensi |
|---|---|---|---|---|
| Teks pesan asli | Di-share pemiliknya | `raw_posts` | Pemilik | 180 hari |
| Penawaran & permintaan | Hasil ekstraksi + review | `listings`, `requests` | Publik (kolom aman) | Sampai ditutup + 90 hari |
| Tawaran penyedia | Penyedia | `offers` | Peminta & penyedia terkait | Ikut permintaan |
| Rekap order | Chat yang di-paste penyedia | `order_batches`, `order_lines` | **Pemilik saja** | 30 hari |
| Kontak (WA/LINE/IG) | Dideteksi dari teks / input | `private_contacts` (RLS) | Pemilik + pihak yang disetujui | Sampai akun dihapus |
| Email kampus | Login OTP | Supabase Auth | Sistem | Sampai akun dihapus |
| Event analitik | Aplikasi | `events` (tanpa isi pesan) | Tim (agregat) | Selama pilot |
| Data riset (survei, wawancara, hitungan chat) | Responden dengan persetujuan | Sheet tim, anonim | Tim | Dihapus setelah kompetisi |

## 13. Referensi

[1] Williams, I., & Powell, L. (2019). Sustainable resource management in higher education institutions: Shift your stuff. *Detritus*, 6, 11–24. https://doi.org/10.31025/2611-4135/2019.13813
[2] Amania, N. A., & Erzed, N. (2025). Rancang Bangun Sistem Dagang Online untuk Transaksi Jual Beli di Lingkungan Universitas Esa Unggul – Kampus Bekasi. *JATI*, 9(6).
[3] Safitri, I. M., & Kurniadi, D. (2024). Rancang Bangun Aplikasi Jual-Beli Barang Secondhand di Komunitas UNP (SecondApps) Berbasis Android. *JATI*, 8(3).
[4] Preloved.U. Campus preloved marketplace project. GitHub. https://github.com/Buckets10/Preloved.U
