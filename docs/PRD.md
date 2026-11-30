# PRD: Oper

> Cari jasa dan layanan sehari-hari di sekitarmu (atau posting kebutuhanmu dan biarkan penyedia datang), bandingkan dengan bantuan AI, lalu ngobrol langsung dengan penyedianya.
>
> Tim: Gedagedigedagedahack · **Case 2: Stronger Communities and Everyday Services** · Pilot: lingkungan sekitar Kampus ITB Ganesha (Dago, Cisitu, Sekeloa, Tamansari, Tubagus Ismail) dan Jatinangor
> Status dokumen: v3.0 (29 Nov 2026) · Pemilik: tim produk
>
> Riwayat perubahan:
> - **v2.0:** fokus dari "bursa yang bisa dicari" ke alur permintaan layanan (intake → routing → antrian → selesai).
> - **v2.1:** terbuka untuk semua orang; verifikasi nomor + rekam jejak + pengakuan komunitas menggantikan email kampus.
> - **v3.0:** fokus pindah ke **penemuan jasa di sekitar (discovery)**. Intake dari pesan WhatsApp tidak lagi jadi alur inti karena terlalu bergantung pada perilaku share/paste yang sulit dibiasakan. Inti produk sekarang: **jelajah jasa sekitar → cari dengan bahasa bebas → (opsional) tanya asisten AI untuk membandingkan → chat in-app dengan penyedia → selesai**. Rekap order dan ruang komunitas mundur ke P2. Fokus hanya jasa/layanan (barang bekas dikeluarkan dari cakupan).
> - **v3.1:** diselaraskan dengan konsep ZonaUang (lihat §13). **Papan Butuh** naik jadi alur inti P0 dua arah: peminta memposting kebutuhan + waktu + budget/fee, penyedia menelusuri papan di areanya lalu menawarkan bantuan lewat chat. Ditambah ulasan dua arah, portofolio, dasbor penyedia, dan panel moderasi admin. Escrow, komisi, biaya posting, dan verifikasi KTP dari ZonaUang **tidak** diambil (alasan di §3).

---

## 1. Ringkasan

Di sekitar kampus ada banyak jasa sehari-hari: jastip, tebengan, angkut pindahan, laundry, bersih-bersih kamar, servis HP/laptop, tukang, les, print dan jilid, jahit. Penyedianya mahasiswa, warga, dan usaha kecil. Masalahnya, informasi tentang mereka tersebar di grup WA, story, akun X, dan mulut ke mulut. Orang yang butuh tidak tahu **siapa yang ada di dekatnya, berapa tarifnya, kapan bisa, dan apakah bisa dipercaya**.

Oper adalah **direktori jasa lokal yang bisa dicari dan diajak ngobrol, plus papan kebutuhan dua arah**. Peminta bisa mencari penyedia, atau memposting kebutuhannya dan membiarkan penyedia yang datang:

1. **Jelajah sekitar.** Daftar jasa per area dan kategori, dengan tarif, jadwal, area layanan, dan tanda kepercayaan dalam format yang seragam.
2. **Cari dengan bahasa bebas.** "laundry antar jemput sekeloa di bawah 8rb/kg" langsung jadi hasil + chip filter yang bisa dikoreksi.
3. **Asisten AI, kalau dibutuhkan.** Seperti pola alphaXiv: hasil pencarian biasa selalu muncul, dan di sampingnya ada tombol **"Tanya AI"** untuk meminta ringkasan, perbandingan, atau rekomendasi. Jawaban AI selalu mengutip kartu jasa yang jadi sumbernya, dan tidak pernah mengarang tarif atau jadwal.
4. **Bandingkan.** Pilih 2–4 jasa → tabel berdampingan + ringkasan AI ("cocok kalau kamu butuh X").
5. **Chat.** Ngobrol langsung dengan penyedia di dalam Oper. Peminta bisa mengirim **kartu kebutuhan** (apa, kapan, di mana, budget), penyedia membalas dengan **kartu penawaran** (tarif, waktu). Saat diterima, pekerjaan tercatat sampai selesai dan bisa dikonfirmasi.
6. **Papan Butuh (dua arah).** Peminta bisa langsung memposting kebutuhan: apa, kapan, di mana, perkiraan durasi, dan budget/fee ("butuh bantu angkut lemari Sabtu pagi, Sekeloa→Cisitu, fee 100rb"). Postingan muncul di tab **Sekitar** dan dikabarkan ke penyedia yang cocok. Penyedia menelusuri papan di areanya dan menekan **"Tawarkan bantuan"** untuk membuka chat. Ini sisi "sosial" ala X yang jadi inti konsep ZonaUang.
7. **Linimasa penyedia (P1).** Penyedia memposting kabar singkat ("Jastip Jumat buka 15 slot", "Laundry libur Minggu") di tab Sekitar yang sama. Orang bisa mengikuti penyedia favoritnya.

**Satu aturan untuk semua pengguna.** Mahasiswa, warga, dan usaha kecil memakai akun, alur, dan aturan yang sama. Kepercayaan dibangun dari hal yang bisa dibuktikan: nomor terverifikasi, jumlah pekerjaan selesai, waktu balas, dan konfirmasi dari pelanggan. Status atau institusi tidak dipakai.

## 2. Masalah

| # | Masalah | Siapa yang terdampak | Akibat |
|---|---------|----------------------|--------|
| M1 | **Tidak tahu siapa yang ada di dekatnya.** Info jasa tersebar di banyak grup, story, akun X, dan mulut ke mulut. | Peminta | Cek banyak tempat, menyerah, atau pakai jasa yang jauh/mahal |
| M2 | **Sulit membandingkan.** Tarif, jadwal, area, dan syarat ditulis dengan format bebas atau tidak ditulis sama sekali. | Peminta | Keputusan lambat, salah pilih |
| M3 | **Sulit menilai kepercayaan.** Tidak ada tanda siapa yang pernah menyelesaikan pekerjaan dengan baik. | Peminta | Ragu memakai penyedia baru, rawan penipuan |
| M4 | **Penyedia kecil sulit ditemukan.** Penyedia baru atau warga yang tidak ada di grup mahasiswa hanya mengandalkan mulut ke mulut. | Penyedia | Kehilangan pelanggan yang sebenarnya ada di sekitarnya |
| M5 | **Percakapan dan kesepakatan tercecer.** Tanya-jawab tarif, jadwal, dan kesepakatan tersebar di japri tanpa catatan. | Keduanya | Salah paham, batal mendadak, tidak ada jejak |

Pemetaan ke hasil yang dituju Case 2:

| Hasil Case 2 | Masalah | Indikator Oper |
|---|---|---|
| **Easier access to services** | M1, M3, M4 | Jumlah tempat yang dicek peminta, % pencarian berhasil, penyedia aktif per area |
| **Faster responses** | M2, M5 | Waktu dari mulai cari sampai memilih penyedia, waktu balas chat pertama |
| **Fewer errors** | M2, M5 | Kesepakatan tercatat di kartu penawaran; salah paham tarif/jadwal yang dilaporkan |

### 2.1 Bukti

**Konteks nasional** *(angka wajib dicek ulang di sumber primer sebelum dikutip, lihat [TODO A6](TODO.md#a6-verifikasi-sumber-sekunder))*:
- Pengguna internet Indonesia sekitar 221 juta jiwa (APJII, 2024) [5]. Saluran digital sudah dipakai luas, tapi pencarian jasa lokal masih lewat media sosial dan grup chat yang tidak terstruktur.
- Tingkat pengangguran terbuka Agustus 2023 sebesar 5,32% (BPS) [6]. Banyak orang punya keterampilan praktis tanpa saluran efektif untuk menawarkan jasanya.

**Dari literatur:** marketplace kampus sebelumnya [2][3][4] menunjukkan kebutuhan mempertemukan penawaran dan permintaan di lingkungan kampus, tapi terbatas pada satu kampus dan katalog yang kosong.

**Dari lapangan (lingkungan sekitar ITB):** sedang dikumpulkan, dengan protokol di [TODO §A](TODO.md#a-riset--bukti-lapangan):
- Hitungan postingan cari/tawar jasa di grup WA lingkungan/kos dan X selama 30 hari.
- Wawancara 6 penyedia (≥ 3 bukan mahasiswa).
- Survei peminta (n ≥ 30): berapa tempat yang dicek, waktu sampai dapat penyedia, sinyal kepercayaan.

> Bagian ini **wajib diperbarui dengan angka nyata** sebelum proposal dikirim. Angka yang belum diukur tidak boleh ditulis.

### 2.2 Alternatif yang ada

| Alternatif | Cari jasa lokal | Bandingkan | Bantuan AI | Chat + catatan kesepakatan | Tanda kepercayaan | Kelebihan nyata |
|---|---|---|---|---|---|---|
| Grup WA lingkungan/kos/angkatan | – (scroll) | – | – | japri, tanpa catatan | kenal langsung | Semua orang sudah di sana |
| Akun info jasa di X / menfess | sebagian (search X) | – | – | DM | – | Jangkauan luas, cepat viral |
| Google Maps | ✅ untuk usaha berlokasi | sebagian | – | – | ulasan bintang | Data usaha formal lengkap |
| Aplikasi jasa on-demand per kategori *(dicek di TODO A4)* | ✅ | – | – | ✅ | ✅ | Proses rapi, pembayaran terintegrasi |
| Marketplace kampus [2][3][4] | sebagian | – | – | sebagian | rendah | Khusus kampus |
| **Oper** | ✅ termasuk penyedia informal | ✅ | ✅ (opsional) | ✅ | ✅ | – |

**Posisi Oper:** Google Maps kuat untuk usaha formal yang punya lokasi, tapi penyedia jasa informal (jastip, tebengan, les, tukang panggilan) tidak ada di sana. Aplikasi on-demand terbatas per kategori dan menuntut penyedia masuk sistem mereka. Oper mengisi celah **jasa informal di lingkungan sekitar**, dengan cara mencari yang lebih manusiawi (bahasa bebas + asisten AI) dan percakapan yang tercatat.

## 3. Tujuan & non-tujuan

**Tujuan**
- G1: Peminta menemukan dan membandingkan **3 penyedia yang cocok dalam < 2 menit** (vs. mencari di grup WA/X).
- G2: Peminta bisa bertanya dengan bahasa bebas dan mendapat jawaban perbandingan yang **selalu mengutip sumbernya** (0 tarif/jadwal karangan).
- G3: Penyedia bisa membuat profil jasa dalam **< 3 menit**, dibantu AI dari deskripsi bebas.
- G4: Percakapan dan kesepakatan (tarif, waktu) tercatat di satu tempat sampai pekerjaan selesai.
- G5: Aman untuk semua orang: nomor terverifikasi untuk menawarkan jasa, rekam jejak, lapor dan blokir.

**Non-tujuan (v1)**
- **Pembayaran, escrow, komisi, dan biaya posting** (ada di rencana ZonaUang). Transaksi tetap langsung antara kedua pihak. Escrow butuh izin dan mitra pembayaran yang tidak realistis untuk pilot; biaya posting menghambat penyedia kecil di fase cold start.
- **Verifikasi KTP** (ada di rencana ZonaUang). Terlalu sensitif untuk pilot (UU PDP); diganti nomor terverifikasi + rekam jejak.
- **Barang bekas / jual-beli.** Fokus jasa dan layanan.
- **Intake dari WhatsApp sebagai alur inti.** Tetap ada sebagai jalan pintas opsional saat membuat profil (tempel teks promo lama), bukan cara utama.
- Peta real-time dan pelacakan lokasi penyedia. Lokasi cukup di tingkat area.
- Rating bintang publik (diganti konfirmasi selesai dan "akan merekomendasikan").
- Multi-kota (arsitektur siap, pilot satu wilayah).
- Scraping grup WA/media sosial.

## 4. Pengguna & persona

Satu jenis akun untuk semua orang. "Peminta" dan "penyedia" adalah peran, bukan jenis akun. Seseorang bisa memakai jasa hari ini dan menawarkan jasa besok.

> Persona di bawah adalah **hipotesis awal** dan akan direvisi dari hasil wawancara ([TODO A2](TODO.md#a2-wawancara-penyedia)).

| Persona | Deskripsi | Kebutuhan utama |
|---------|-----------|-----------------|
| **Sari, penghuni kos Sekeloa** | Baru pindah, belum kenal siapa-siapa di sekitar. Butuh laundry antar-jemput dan bantu angkut lemari. | Lihat cepat siapa yang ada di dekatnya, tarif, dan bisa dipercaya atau tidak |
| **Raka, mahasiswa sibuk** | Butuh tebengan ke Jatinangor Jumat sore dan servis laptop yang lambat. | Tanya dengan bahasa sendiri, dapat perbandingan singkat, langsung chat |
| **Bu Rina, laundry kiloan di Cisitu** | Menerima order lewat WA, dikenal dari mulut ke mulut. Tidak ada di grup mahasiswa. | Ditemukan penghuni kos baru di sekitarnya tanpa repot |
| **Dimas, admin jastip** | Buka jastip makanan Jatinangor–Ganesha 3×/minggu. | Mengumumkan slot dan menjawab pertanyaan di satu tempat |
| **Pak Asep, angkut & servis di Sekeloa** | Punya mobil bak, ramai saat musim pindahan. | Dihubungi orang di areanya, dengan kebutuhan yang sudah jelas |

Cakupan pilot: Tebengan · Jastip & antar · Angkut/pindahan · Laundry · Bersih-bersih kamar/rumah · Servis HP/laptop/elektronik · Tukang & perbaikan kecil · Les/tutoring · Print & jilid · Jahit & permak · Lainnya.

## 5. Fitur & requirement

Prioritas: **P0** = wajib untuk prototipe & video (30 Nov), **P1** = wajib untuk Final Day (16 Des), **P2** = setelah kompetisi.

### F1. Jelajah sekitar (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F1.1 | Beranda `/` menampilkan jasa di **area saya** (dipilih saat onboarding atau dari "Pakai lokasi saat ini" yang dipetakan ke area terdekat di perangkat, koordinat tidak disimpan) | P0 |
| F1.2 | Baris kategori dengan ikon + jumlah penyedia di area itu | P0 |
| F1.3 | Kartu jasa seragam: nama penyedia, judul layanan, kategori, **tarif mulai** (atau "Tidak disebut"), area layanan, jadwal/"Buka sekarang", badge kepercayaan, waktu balas rata-rata | P0 |
| F1.4 | Bagian "Baru di sekitarmu" dan "Sering dipakai tetangga" (berdasarkan pekerjaan selesai di area itu) | P1 |
| F1.5 | Area tetangga ikut tampil dengan label jarak kasar ("area sebelah") | P0 |
| F1.6 | Tampilan peta area (bukan titik lokasi persis) | P2 |

### F2. Pencarian bahasa bebas (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F2.1 | Satu search bar; input Indonesia/Inggris/campur, slang harga ("8rb", "gocap"), typo | P0 |
| F2.2 | Kueri diubah jadi filter terstruktur (kategori, area, tarif maks, hari/jam, "antar-jemput", dll.) dan ditampilkan sebagai **chip yang bisa dihapus/diubah** | P0 |
| F2.3 | Hasil langsung muncul (tanpa menunggu AI), diurutkan relevansi lalu kedekatan area | P0 |
| F2.4 | Parse kueri pakai LLM dengan cache; fallback regex + kamus jika AI mati | P0 |
| F2.5 | Saran kueri populer per area ("laundry kiloan", "tebengan jatinangor") | P1 |
| F2.6 | Pencarian semantik (embedding) digabung dengan full-text (hybrid) | P1 |
| F2.7 | Hasil kosong → CTA "Posting kebutuhanmu" (F7) | P0 |

### F3. Asisten AI "Tanya AI" (P0, pembeda utama)

Pola interaksi mengikuti alphaXiv: **hasil biasa selalu ada; AI hadir sebagai panel tambahan yang dipanggil saat perlu.** AI tidak menggantikan daftar hasil.

| ID | Requirement | Prio |
|----|-------------|------|
| F3.1 | Tombol **"Tanya AI"** di halaman hasil, di halaman bandingkan, dan di profil jasa. Desktop: panel samping. Mobile: bottom sheet. | P0 |
| F3.2 | Jika kueri berbentuk pertanyaan ("mana laundry yang paling murah dan bisa antar jemput?"), tampilkan **saran** "Mau dibantu bandingkan?" tanpa langsung memanggil AI | P0 |
| F3.3 | Jawaban di-*stream*, ringkas, dan **setiap klaim mengutip kartu jasa** dengan penanda `[1]`, `[2]` yang bisa diklik dan menyorot kartu terkait | P0 |
| F3.4 | AI hanya memakai data dari tool (hasil pencarian, detail jasa, paket tarif, statistik balas). Field yang tidak ada ditulis "tidak disebut". **Tidak boleh mengarang tarif, jadwal, atau ulasan.** | P0 |
| F3.5 | Percakapan lanjutan ("kalau yang buka hari Minggu?") memakai konteks yang sama dan boleh memicu pencarian baru lewat tool | P0 |
| F3.6 | Tombol aksi di jawaban: "Bandingkan yang ini", "Chat penyedia [1]", "Posting kebutuhan" | P1 |
| F3.7 | Di profil jasa: "Tanya tentang jasa ini" (mis. "bisa cuci sepatu?") → AI menjawab dari profil/FAQ, atau menyarankan bertanya langsung lewat chat jika tidak ada datanya | P1 |
| F3.8 | Batas penggunaan: 20 pertanyaan/hari untuk tamu, 60 untuk akun; riwayat percakapan AI tersimpan 30 hari untuk akun | P1 |
| F3.9 | Saat AI tidak tersedia (`AGENT_DISABLED=1`, kuota habis, timeout), tombol tetap ada dengan pesan jelas; pencarian dan bandingkan tetap jalan | P0 |

### F4. Bandingkan (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F4.1 | "+ Bandingkan" di setiap kartu; tray mengambang menampung 2–4 jasa | P0 |
| F4.2 | Tabel berdampingan: tarif & satuan, paket, area layanan, jadwal, antar-jemput, waktu balas, pekerjaan selesai, % merekomendasikan, badge | P0 |
| F4.3 | Nilai terbaik di tiap baris di-highlight; "Tidak disebut" tampil jelas | P0 |
| F4.4 | **Ringkasan AI** di atas tabel: "Pilih [1] kalau butuh cepat, [2] kalau mau paling murah", dengan kutipan | P0 |
| F4.5 | Mobile: swipe horizontal dengan kolom label lengket | P0 |

### F5. Profil jasa (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F5.1 | Halaman `/s/[id]`: judul, deskripsi, **daftar paket/tarif**, area layanan, jadwal mingguan, syarat (mis. minimal 3 kg), foto, FAQ | P0 (foto P1) |
| F5.2 | Kartu penyedia: nama tampilan, badge (nomor terverifikasi, N pekerjaan selesai, % rekomendasi), waktu balas median, bergabung sejak | P0 |
| F5.3 | Tombol utama **"Chat"**; tombol sekunder "Ikuti" (F8) dan "Bagikan" (link + OG image untuk disebar ke grup WA) | P0 (Ikuti P1) |
| F5.4 | Jasa lain dari penyedia yang sama | P1 |
| F5.5 | **Portofolio**: foto hasil kerja + keterangan singkat (mis. "sebelum/sesudah servis", "hasil jahit") | P1 |
| F5.6 | Ulasan singkat yang ditulis peminta setelah pekerjaan selesai (teks ≤ 280 karakter, opsional, dimoderasi) di samping agregat | P1 |

### F6. Chat & kesepakatan (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F6.1 | Chat 1:1 in-app antara peminta dan penyedia, realtime, dengan status terkirim/dibaca dan indikator belum dibaca di nav | P0 |
| F6.2 | Chat dimulai dari profil jasa; kartu konteks jasa tersemat di atas percakapan | P0 |
| F6.3 | **Kartu kebutuhan** (peminta): apa, kapan, di mana (area), budget, catatan. Bisa diisi dari teks bebas dengan bantuan AI ("Rapikan jadi kartu") | P0 |
| F6.4 | **Kartu penawaran** (penyedia): tarif, waktu, catatan → peminta **Terima/Tolak** | P0 |
| F6.5 | Penawaran diterima → **pekerjaan** tercatat dengan status `agreed → in_progress → done` (+ `cancelled`), timestamp tiap transisi | P0 |
| F6.6 | Setelah `done`: peminta konfirmasi "Selesai sesuai?" + "Akan merekomendasikan?" + catatan privat opsional. Publik hanya agregat. | P0 (P0 tanpa catatan) |
| F6.6b | **Ulasan dua arah**: penyedia juga menilai peminta ("Peminta sesuai kesepakatan?"). Agregat peminta hanya terlihat oleh penyedia yang sedang chat dengannya. | P1 |
| F6.7 | Kontak (nomor WA) **tidak perlu** dibagikan. Setelah penawaran diterima, kedua pihak boleh membuka tombol "Lanjut di WhatsApp" jika penyedia mengizinkan | P1 |
| F6.8 | Kirim foto di chat | P1 |
| F6.9 | Blokir dan lapor dari chat; pesan yang dilaporkan bisa ditinjau admin | P1 |
| F6.10 | Nomor HP/tautan pembayaran mencurigakan di chat diberi peringatan keamanan ("Jangan transfer penuh di muka ke penyedia tanpa rekam jejak") | P1 |
| F6.11 | Balasan cepat penyedia (template: "Bisa, kak", "Penuh hari ini") | P1 |

### F7. Papan Butuh (P0, inti dua arah)

Diadaptasi dari alur inti ZonaUang: pencari jasa memposting kebutuhan, penyedia menelusuri postingan lalu menghubungi.

| ID | Requirement | Prio |
|----|-------------|------|
| F7.1 | Tombol "+ Posting kebutuhan" (dan CTA dari pencarian kosong): tulis bebas → AI merapikan jadi kartu: kategori, kebutuhan, area/rute, waktu dibutuhkan, **perkiraan durasi**, **budget/fee**, catatan. Field kosong = "Tidak disebut". Form manual selalu ada. | P0 |
| F7.2 | Postingan tampil di tab **Sekitar** (area pembuat + area tetangga), urut terbaru; filter kategori dan "yang bisa saya kerjakan" (sesuai kategori jasa saya) | P0 |
| F7.3 | Saat terbit, postingan dikabarkan ke ≤ 10 penyedia dengan jasa aktif yang cocok (kategori + area + jadwal) | P0 |
| F7.4 | Penyedia menekan **"Tawarkan bantuan"** → percakapan baru dengan kartu kebutuhan tersemat; penyedia bisa langsung mengirim kartu penawaran (negosiasi di chat) | P0 |
| F7.5 | Kartu Butuh menampilkan jumlah penyedia yang sudah menawarkan ("3 penyedia menawarkan") tanpa membuka identitas mereka ke publik | P0 |
| F7.6 | Pemilik menutup postingan saat sudah dapat penyedia; postingan yang punya pekerjaan `agreed` otomatis berlabel "Sudah dapat bantuan" | P0 |
| F7.7 | Link publik `/b/[slug]` + gambar OG + "Salin untuk grup WA" | P1 |
| F7.8 | Kedaluwarsa: saat waktu yang dibutuhkan lewat, atau 14 hari untuk yang fleksibel; jasa baru yang cocok dikabarkan ke pemilik Butuh yang masih terbuka | P1 |
| F7.9 | Batas: akun baru maks 3 Butuh terbuka; penyedia maks 15 "Tawarkan bantuan"/hari (anti-spam) | P1 |

### F8. Linimasa penyedia (P1)

| ID | Requirement | Prio |
|----|-------------|------|
| F8.1 | Di tab **Sekitar** yang sama: postingan singkat dari penyedia (teks ≤ 280 karakter + 1 foto opsional), bercampur dengan postingan Butuh; filter "Butuh / Penyedia / Semua" | P1 |
| F8.2 | Jenis postingan penyedia: buka slot, promo, libur/tutup, info umum. Postingan bisa ditautkan ke jasa. | P1 |
| F8.3 | Aksi di postingan: "Chat", "Simpan", "Bagikan". **Tidak ada** kolom komentar/balasan publik di v1 (mencegah keributan dan spam; percakapan lewat chat) | P1 |
| F8.4 | Ikuti penyedia → postingannya diprioritaskan + notifikasi untuk postingan "buka slot" | P1 |
| F8.5 | Batas: 3 postingan/hari per penyedia; postingan kedaluwarsa 7 hari | P1 |

### F9. Penyedia: buat & kelola jasa (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F9.1 | Alur "Tawarkan jasa": pilih kategori → **ceritakan jasamu dengan bahasa sendiri** (atau tempel teks promo lama) → AI mengisi draf (judul, paket & tarif, area, jadwal, syarat, FAQ) → review & edit → terbit | P0 |
| F9.2 | Field yang tidak disebut ditandai "Tidak disebut" dan ditanyakan lewat chip ("Tarif per kg berapa?"), boleh dilewati | P0 |
| F9.3 | Form manual tanpa AI selalu tersedia | P0 |
| F9.4 | Kelola jasa: aktif/jeda, edit paket, jadwal mingguan, "Libur hari ini" | P0 |
| F9.5 | Inbox penyedia: daftar chat + filter "Butuh jawaban", pekerjaan berjalan | P0 |
| F9.6 | **Dasbor penyedia**: dilihat, chat masuk, Butuh yang cocok, penawaran diterima, pekerjaan selesai, waktu balas median, perkiraan pendapatan dari penawaran yang selesai | P1 |
| F9.7 | Nomor HP/kontak di teks yang ditempel **disamarkan sebelum ke LLM** dan tidak muncul di profil publik | P0 |

### F10. Akun, kepercayaan & keamanan (P0)

| Tingkat | Cara | Bisa |
|---|---|---|
| Tamu | (tanpa login) | Jelajah, cari, Tanya AI (terbatas), lihat profil |
| Akun | Login email OTP | Chat, posting Butuh (akun baru maks. 3 aktif), ikuti, simpan |
| **Nomor terverifikasi** | OTP SMS | Menawarkan jasa, mengirim kartu penawaran, posting di linimasa |
| Berpengalaman | ≥ 3 pekerjaan selesai dengan konfirmasi | Batas harian dilonggarkan |

| ID | Requirement | Prio |
|----|-------------|------|
| F10.1 | Login email OTP untuk semua orang, tanpa batasan domain | P0 |
| F10.2 | Verifikasi nomor via OTP SMS untuk menawarkan jasa | P1 (prototipe: 🧪 status diisi lewat seed) |
| F10.3 | Profil publik hanya berisi data yang perlu (lihat F5.2). **Tidak ada** label mahasiswa/non-mahasiswa, institusi, atau KTP. | P0 |
| F10.4 | Lapor jasa/postingan/chat/pengguna; 3 laporan dari akun berbeda → jasa dijeda menunggu tinjauan | P1 |
| F10.5 | Moderasi kata kunci: joki tugas/ujian/absen, obat keras, akun/kredensial, jasa berizin profesi | P0 (kamus) |
| F10.6 | Rate limit: pesan chat pertama ke penyedia baru maks 20/hari per akun baru (anti-spam) | P1 |
| F10.7 | Panduan keamanan jasa tatap muka (tebengan, angkut, jasa di kamar) ditampilkan di chat saat kesepakatan dibuat | P1 |
| F10.8 | **Panel admin** sederhana (`/admin`): antrian laporan, jeda/aktifkan jasa & postingan, blokir akun, statistik agregat (pengguna, jasa aktif, Butuh, pekerjaan selesai). Admin tidak bisa membaca chat kecuali pesan yang dilaporkan. | P1 |

### F11. Notifikasi

| Kanal | Kapan | Prio |
|-------|-------|------|
| In-app realtime (badge + inbox) | Pesan chat, penawaran, kesepakatan, Butuh yang cocok | P0 |
| Web Push (PWA) | Pesan chat baru, penawaran, Butuh yang cocok (penyedia), postingan "buka slot" dari yang diikuti | P1 |
| Email | Pesan belum dibaca > 12 jam (sekali per percakapan) | P1 |

### F12. Instrumentasi (P0)

Event (tabel `events`, tanpa isi pesan): `search_performed`, `search_zero_result`, `filter_chip_removed`, `ai_opened`, `ai_answered`, `ai_citation_clicked`, `compare_opened`, `service_viewed`, `chat_started`, `need_card_sent`, `quote_sent`, `quote_accepted`, `job_done`, `feedback_given`, `need_posted`, `service_published`, `post_published`.

### 5.13 Taksonomi & area

**Kategori jasa:** Tebengan · Jastip & antar · Angkut/pindahan · Laundry · Bersih-bersih · Servis HP/laptop/elektronik · Tukang & perbaikan kecil · Les/tutoring · Print & jilid · Jahit & permak · Lainnya
**Dilarang:** joki tugas/ujian/absen, obat keras, akun/kredensial, jasa yang memerlukan izin profesi yang tidak dimiliki penyedia (mis. instalasi listrik besar/gas).

**Area pilot:** Ganesha/Tamansari · Dago · Cisitu/Lebak Gede · Sekeloa · Tubagus Ismail · Pelesiran · Cigadung · Jatinangor (Sayang/Cikuda/Hegarmanah) · Lainnya. Setiap area punya titik tengah kasar dan daftar area tetangga (untuk "sekitar" dan "area sebelah").

## 6. User stories utama

1. Sebagai **penghuni kos baru**, saya membuka Oper dan langsung melihat laundry, tukang, dan jastip di sekitar Sekeloa beserta tarifnya.
2. Sebagai **peminta**, saya ketik "laundry antar jemput di bawah 8rb/kg" dan langsung dapat hasil dengan chip filter yang bisa saya ubah.
3. Sebagai **peminta yang bingung**, saya tekan "Tanya AI" dan bertanya "mana yang paling cocok kalau saya butuh besok pagi?". AI menjawab singkat dengan kutipan [1] [2] ke kartu jasa yang bisa saya klik.
4. Sebagai **peminta**, saya bandingkan 3 jasa servis laptop berdampingan dan membaca ringkasan "pilih yang mana untuk kebutuhan apa".
5. Sebagai **peminta**, saya chat penyedia, mengirim kartu kebutuhan, menerima kartu penawaran, lalu menandai selesai setelah dikerjakan.
6. Sebagai **pemilik laundry**, saya cukup menceritakan jasa saya dengan bahasa sendiri, dan profil jasa saya terisi rapi dalam beberapa menit.
7. Sebagai **admin jastip**, saya memposting "Jumat buka 15 slot" di linimasa dan orang yang mengikuti saya dikabari.
8. Sebagai **peminta**, pencarian "tukang jahit tas Cigadung" kosong. Saya posting Butuh dengan fee 50rb, dan penyedia yang cocok membuka chat dengan saya.
9. Sebagai **Pak Asep (angkut)**, saya membuka tab Sekitar setiap pagi, melihat 4 postingan "butuh angkut" di Sekeloa, dan menekan "Tawarkan bantuan" di dua yang jadwalnya cocok.

## 7. Acceptance criteria kunci (prototipe 30 Nov)

- **AC1** Kueri "laundry antar jemput sekeloa di bawah 8rb/kg" menghasilkan chip `kategori: Laundry`, `area: Sekeloa (+ sekitar)`, `tarif ≤ 8.000/kg`, `antar-jemput`; jasa dengan tarif > 8.000 tidak muncul, jasa dengan tarif tidak disebut tampil di akhir dengan label.
- **AC2** Hasil pencarian muncul **sebelum** dan **tanpa** memanggil asisten AI.
- **AC3** Jawaban "Tanya AI" pada golden set 20 pertanyaan: **100% angka tarif/jadwal yang disebut ada di data jasa yang dikutip**, setiap paragraf punya ≥ 1 kutipan, dan field kosong ditulis "tidak disebut".
- **AC4** Chat realtime: pesan muncul di perangkat lawan dalam < 2 detik; hanya kedua peserta yang bisa membaca (diuji di level RLS).
- **AC5** Alur kartu kebutuhan → kartu penawaran → terima → selesai → konfirmasi berjalan end-to-end, dengan timestamp tiap transisi.
- **AC6** AI dimatikan (`AGENT_DISABLED=1`) → jelajah, cari (fallback), bandingkan (tanpa ringkasan), profil, dan chat tetap jalan.
- **AC7** Akun tanpa nomor terverifikasi tidak bisa menerbitkan jasa atau mengirim kartu penawaran (RLS).
- **AC8** Nomor HP di teks yang ditempel tidak terkirim ke LLM dan tidak muncul di profil publik.
- **AC9** Tidak ada field, label, atau filter berbasis status mahasiswa/institusi.
- **AC10** Postingan Butuh "butuh angkut lemari Sabtu pagi Sekeloa ke Cisitu fee 100rb" menghasilkan kartu `kategori: Angkut`, `rute: Sekeloa → Cisitu`, `waktu: Sabtu 08.00`, `budget: 100.000`, `durasi: Tidak disebut`; kartu muncul di tab Sekitar akun penyedia angkut di Sekeloa dalam < 5 detik dan **tidak** muncul sebagai notifikasi di penyedia laundry.

## 8. Arah UX & visual

- **PWA, satu aplikasi untuk semua layar.** Di desktop dipakai sebagai web biasa; di HP bisa dipakai di browser atau **di-install ke home screen** dan terasa seperti app native (fullscreen, ikon, push, berbagi lewat sheet native). Detail di [ARCHITECTURE §7](ARCHITECTURE.md#7-pwa-satu-codebase-web-di-desktop-terasa-native-di-hp).
- **Mobile-first.** Bottom nav: **Beranda · Cari · Sekitar** (papan Butuh; linimasa penyedia menyusul di P1) **· Chat · Saya**. Tombol "+" mengambang: "Posting kebutuhan" / "Tawarkan jasa".
- **Sekitar terasa seperti timeline X**: kartu Butuh bertumpuk vertikal (avatar inisial, nama tampilan, area, waktu posting, kebutuhan, chip waktu/budget/durasi), tanpa kolom balasan; tombol utama "Tawarkan bantuan" untuk penyedia, "Bagikan" untuk semua.
- **Desktop:** layout dua kolom ala alphaXiv. Kiri: hasil/kartu. Kanan: panel Tanya AI yang bisa dibuka-tutup. Di mobile panel AI menjadi bottom sheet setengah layar yang bisa ditarik penuh.
- **Kutipan AI:** penanda `[1]` berwarna aksen; hover/tap menyorot kartu di daftar dan memunculkan pratinjau kecil (nama, tarif, area).
- **Identitas:** "Oper" = mengoper kebutuhan ke orang yang bisa membantu. Nada ramah, bahasa sehari-hari yang sopan untuk semua umur.
- **Inklusif:** bahasa sederhana tanpa istilah kampus, ukuran huruf dasar ≥ 16px, alur penyedia ≤ 3 ketukan untuk membalas chat dan mengirim penawaran.
- **Warna:** satu aksen hangat (oranye-koral) + netral; status dibedakan ikon + label, bukan hanya warna. "Tidak disebut" = chip garis putus-putus.
- **Momen kunci demo:** tanya AI "mana yang paling cocok…" → jawaban streaming dengan kutipan → klik [2] → kartu tersorot → Chat → kartu penawaran → selesai.
- Komponen: shadcn/ui + Tailwind, font Plus Jakarta Sans, skeleton loading, animasi halus (framer-motion) saat kartu tersorot.
- Aksesibilitas: kontras AA, target sentuh ≥ 44px, panel AI bisa dioperasikan keyboard, jawaban AI dibaca screen reader (aria-live polite).

## 9. Metrik keberhasilan

Uji dengan **15 peminta + 6 penyedia (≥ 3 bukan mahasiswa)**. Protokol di [TODO §B](TODO.md#b-uji-awal--uji-lapangan).

| Metrik | Definisi | Pembanding | Target |
|--------|----------|------------|--------|
| **Finding success** | % tugas cari yang menemukan penyedia sesuai kriteria | Cari di grup WA + X | Oper ≥ 85%, ≥ +25 poin |
| **Time to shortlist 3** | Detik sampai peserta bisa menyebut 3 penyedia + tarif + jadwal | Grup WA + X | ≤ 50% waktu pembanding |
| **AI helpfulness** | % peserta yang menilai jawaban Tanya AI membantu (≥ 4/5) dan % jawaban tanpa kesalahan fakta | (tanpa pembanding) | ≥ 70% membantu, 0 kesalahan tarif |
| **AI usage** | % sesi pencarian yang membuka Tanya AI | (tanpa pembanding) | Dicatat (untuk melihat apakah AI memang dipakai saat perlu, bukan dipaksa) |
| **Time to first reply** | Menit dari chat pertama sampai balasan penyedia | Median jeda balasan di grup (hitungan A1) | Lebih cepat dari pembanding |
| **Provider time to publish** | Menit dari mulai sampai jasa terbit | Form manual tanpa AI | Median ≤ 3 menit |
| **SUS** | System Usability Scale (peminta & penyedia terpisah) | (tanpa pembanding) | ≥ 75; selisih penyedia mahasiswa vs bukan ≤ 10 poin |

Metrik pasca-pilot: penyedia aktif per area, pencarian/minggu, % pencarian nol hasil, % chat yang jadi kesepakatan, % pekerjaan selesai dengan "akan merekomendasikan".

## 10. Asumsi & risiko

| Risiko | Mitigasi |
|--------|----------|
| **Katalog kosong (cold start)** | Seed awal dari penyedia hasil wawancara (dengan izin); onboarding penyedia dibantu AI < 3 menit; tim mendaftarkan penyedia offline (laundry, tukang) bersama mereka; link profil jasa bisa disebar ke grup WA |
| Penyedia tidak membuka Oper dan tetap di WA | Notifikasi push + email untuk pesan belum dibaca; balasan cepat ≤ 3 ketukan; opsi "Lanjut di WhatsApp" setelah kesepakatan |
| **AI mengarang tarif/jadwal** | AI hanya boleh memakai data dari tool; validasi pasca-jawaban: setiap angka rupiah di jawaban dicek ada di data jasa yang dikutip, kalau tidak → kalimat diganti "tarif tidak disebut, tanyakan lewat chat"; golden set eval |
| AI dipakai berlebihan, mahal | AI hanya dipanggil saat pengguna menekan "Tanya AI"; parse kueri di-cache; model mini; batas harian |
| Chat dipakai untuk penipuan/spam | Nomor terverifikasi untuk penyedia, batas pesan akun baru, peringatan pola transfer di muka, lapor & blokir |
| Jasa tatap muka berisiko | Panduan keamanan, rekam jejak terlihat, lapor, riwayat chat tersimpan |
| Penyedia non-mahasiswa kesulitan memakai aplikasi | Onboarding dengan bahasa bebas, alur balas ≤ 3 ketukan, uji SUS terpisah |
| Kepatuhan data (UU PDP No. 27/2022) | Minimisasi data, persetujuan eksplisit, retensi terbatas, hak hapus akun (§12) |

### Keberlanjutan
- **Mitra pilot:** 6 penyedia dari wawancara + 1–2 pengelola kos yang mau membagikan link Oper ke penghuni.
- **Biaya:** Neon & Vercel free tier, model mini untuk parse (di-cache) dan Tanya AI (hanya saat diminta), OTP SMS hanya untuk penyedia. Estimasi di [TODO C11](TODO.md#c-kode-prototipe).
- **Model pendanaan setelah pilot (hipotesis, belum diuji):** gratis untuk peminta. Pilihan yang akan diuji: fitur penyedia lanjutan (statistik, postingan disorot) berbayar kecil, atau sponsor area oleh pengelola kos/RW. Tanpa komisi karena Oper tidak memproses pembayaran.
- **Replikasi:** kategori dan area dapat dikonfigurasi untuk lingkungan lain.

## 11. Ruang lingkup rilis & status

| Rilis | Tanggal | Isi |
|-------|---------|-----|
| **Prototipe** | 30 Nov 2026 | F1 (P0), F2 (P0), F3 (P0), F4, F5 (P0), F6 (P0), F7 (P0), F9 (P0), F10 (P0), F12, seed data |
| **Uji lapangan** | 7–15 Des 2026 | F2.6, F3.6–F3.8, F5.5–F5.6, F6.6b, F6.7–F6.11, F7.7–F7.9, F8 linimasa penyedia, F9.6, F10.2, F10.4, F10.6–F10.8, F11 push/email, uji lapangan |
| **Final Day** | 16 Des 2026 | Lihat [ROADMAP](ROADMAP.md#m3--final-day-16-des) |
| **v2** | 2027 | Ruang komunitas (kos/RW), peta area, rekap order untuk penyedia volume tinggi, multi-kota, verifikasi identitas opsional yang patuh UU PDP |

**Status fitur (diperbarui setiap hari):**

| Fitur | Status |
|---|---|
| F1 Jelajah sekitar | 🗓 Rencana |
| F2 Pencarian + chip filter | 🗓 Rencana |
| F3 Tanya AI dengan kutipan | 🗓 Rencana |
| F4 Bandingkan + ringkasan AI | 🗓 Rencana |
| F5 Profil jasa | 🗓 Rencana |
| F6 Chat + kartu kebutuhan/penawaran + selesai | 🗓 Rencana |
| F7 Papan Butuh + Tawarkan bantuan | 🗓 Rencana |
| F8 Linimasa penyedia | 🗓 Rencana |
| F9 Buat jasa dibantu AI | 🗓 Rencana |
| F10 Login + tingkat kepercayaan | 🗓 Rencana |

*(Ganti ke ✅ Jalan / 🧪 Simulasi sesuai kenyataan. Jangan menandai ✅ untuk fitur yang hanya berupa mockup.)*

## 12. Privasi, kepatuhan & etika

- Mengikuti prinsip **UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi**: minimisasi data, persetujuan eksplisit, tujuan jelas, retensi terbatas, hak melihat dan menghapus data.
- **Tidak mengumpulkan** KTP, status mahasiswa, institusi, alamat lengkap, atau lokasi real-time. "Pakai lokasi saat ini" dipetakan ke area di perangkat; koordinat tidak dikirim ke server.
- **Isi chat tidak dikirim ke LLM**, kecuali pengguna sendiri menekan "Rapikan jadi kartu" pada teks yang ia tulis (dan kontak disamarkan dulu).
- Pertanyaan ke Tanya AI dikirim ke LLM bersama data jasa publik saja. Tidak ada data pribadi pengguna lain di konteks AI.
- Catatan setelah pekerjaan bersifat privat; publik hanya melihat agregat.
- Retensi: chat 180 hari setelah pesan terakhir (bisa dihapus lebih cepat oleh pengguna), riwayat Tanya AI 30 hari, postingan linimasa 7 hari, event analitik tanpa isi pesan.

| Data | Sumber | Disimpan | Akses | Retensi |
|---|---|---|---|---|
| Profil jasa & paket | Penyedia | `services`, `service_packages` | Publik | Sampai dihapus |
| Teks deskripsi mentah untuk AI | Penyedia | Tidak disimpan (hanya hasil draf) | – | – |
| Pertanyaan & jawaban Tanya AI | Pengguna | `ai_threads`, `ai_messages` | Pemilik | 30 hari |
| Chat & kartu kebutuhan/penawaran | Kedua pihak | `conversations`, `messages`, `jobs` | Peserta percakapan | 180 hari setelah pesan terakhir |
| Postingan linimasa & Butuh | Pengguna | `posts`, `needs` | Publik | 7 / 14 hari |
| Konfirmasi & catatan | Peminta | `feedback` | Penulis + penerima; publik agregat | Sampai akun dihapus |
| Nomor HP terverifikasi | OTP SMS | `profiles.phone_verified_at` (nomor di tabel akun Auth.js) | Sistem | Sampai akun dihapus |
| Email | Login OTP | Tabel `users` Auth.js (Neon) | Sistem | Sampai akun dihapus |
| Event analitik | Aplikasi | `events` (tanpa isi pesan) | Tim (agregat) | Selama pilot |
| Data riset | Responden dengan persetujuan | Sheet tim, anonim | Tim | Dihapus setelah kompetisi |

## 13. Referensi

[1] Williams, I., & Powell, L. (2019). Sustainable resource management in higher education institutions: Shift your stuff. *Detritus*, 6, 11–24. https://doi.org/10.31025/2611-4135/2019.13813
[2] Amania, N. A., & Erzed, N. (2025). Rancang Bangun Sistem Dagang Online untuk Transaksi Jual Beli di Lingkungan Universitas Esa Unggul – Kampus Bekasi. *JATI*, 9(6).
[3] Safitri, I. M., & Kurniadi, D. (2024). Rancang Bangun Aplikasi Jual-Beli Barang Secondhand di Komunitas UNP (SecondApps) Berbasis Android. *JATI*, 8(3).
[4] Preloved.U. Campus preloved marketplace project. GitHub. https://github.com/Buckets10/Preloved.U
[5] APJII. (2024). Survei Penetrasi Internet Indonesia 2024. https://survei.apjii.or.id/
[6] Badan Pusat Statistik. (2023). Keadaan Angkatan Kerja di Indonesia Agustus 2023. https://www.bps.go.id/
[7] Undang-Undang Republik Indonesia Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.

**Inspirasi & bahan latar (wajib dideklarasikan di proposal):**
- **ZonaUang (2025):** *Project Plan* mata kuliah WI2022 Manajemen Proyek (K5-03) tentang "Sistem Penyedia Jasa Umum Tersentralisasi" yang direncanakan menempel di platform/e-commerce X. Dua anggota tim Oper (Adhimas A. Bimo, Muh. Rusmin N.) ikut menyusunnya. Dokumen itu berupa rencana manajemen proyek (business case, WBS, jadwal, biaya, risiko), **tanpa kode dan tanpa desain antarmuka**.
  - **Diambil sebagai inspirasi konsep:** pencari memposting kebutuhan + waktu + fee; penyedia menelusuri postingan lalu menghubungi; chat & negosiasi; ulasan dua arah; profil penyedia dengan portofolio; wishlist (simpan jasa); dasbor penyedia; panel admin.
  - **Tidak diambil:** integrasi ke e-commerce X, escrow & pembayaran, komisi & biaya posting, verifikasi KTP, jasa digital/global.
  - **Ditambahkan Oper:** fokus lingkungan sekitar (area), pencarian bahasa bebas, asisten AI berkutipan, kartu kebutuhan/penawaran di chat, model kepercayaan terbuka tanpa KTP.
  - Angka sekunder di dokumen itu (mis. e-Conomy SEA, BPS, APJII) **tidak** dikutip ulang dari sana; dicek ke sumber primer (TODO A6). Tidak ada teks yang disalin. Hubungan ini wajib ditulis jujur di bagian deklarasi proposal.
- **alphaXiv:** hanya inspirasi **pola interaksi** (hasil pencarian + panel asisten AI dengan kutipan yang dipanggil saat perlu). Tidak memakai nama, merek, atau aset visualnya.
