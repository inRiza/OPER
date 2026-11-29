# PRD — Oper

> Mengubah postingan chat kampus yang berserakan jadi bursa yang bisa dicari, untuk jasa antar-mahasiswa dan barang preloved.
>
> Tim: Gedagedigedagedahack · Case 2: Stronger Communities and Everyday Services · Pilot: ITB
> Status dokumen: v1.0 (29 Nov 2026) · Pemilik: tim produk

---

## 1. Ringkasan

Oper menerima pesan WhatsApp yang **sudah ada** (di-share satu ketuk atau di-paste), lalu AI agent memecahnya jadi kartu terstruktur: harga, kondisi/lingkup jasa, lokasi, ketersediaan. Pembeli mencari dengan bahasa sehari-hari ("kalkulator scientific di bawah 150rb deket kampus"), membandingkan kartu berdampingan, dan kalau tidak ketemu, pencariannya berubah jadi **kartu "Dicari"** yang bisa disebar ke grup dan akan memberi tahu pembeli saat ada yang cocok, bahkan semester depan.

Oper **tidak menggantikan grup WA**. Grup tetap jadi tempat jangkauan; Oper jadi pencarian, perbandingan, dan ingatannya.

## 2. Masalah

| # | Masalah | Dampak |
|---|---------|--------|
| P1 | Tawaran tersebar di grup WA, story, akun anonim (menfess) X | Pembeli tidak tahu harus cari di mana |
| P2 | Postingan tenggelam dalam hitungan hari | Tawaran bagus hilang sebelum dilihat |
| P3 | Format bebas, tidak seragam | Sulit membandingkan harga/kondisi |
| P4 | Waktu tidak sinkron: mahasiswa lulus jual buru-buru (Jun–Agu), maba butuh barang berbulan-bulan kemudian | Barang terbuang atau dijual murah ke luar kampus; maba beli baru |
| P5 | Marketplace kampus sebelumnya minta posting ulang di platform baru | Adopsi rendah, katalog kosong |

## 3. Tujuan & non-tujuan

**Tujuan**
- G1 — Seller bisa mempublikasikan pesan WA yang sudah ada dalam **< 60 detik**.
- G2 — Buyer bisa menemukan dan membandingkan **3 tawaran dalam < 2 menit** (vs. scroll grup WA).
- G3 — Permintaan yang tidak terpenuhi tidak hilang: jadi kartu Dicari yang hidup sampai ada match.
- G4 — Aman: hanya email kampus yang bisa posting; kontak hanya tampil atas permintaan.

**Non-tujuan (v1)**
- Pembayaran, escrow, ongkir, rating/review.
- Chat in-app (kontak diarahkan ke WhatsApp).
- Multi-kampus (arsitektur siap, tapi pilot hanya ITB).
- Scraping otomatis grup WA/X (melanggar ToS & privasi; lihat §12).

## 4. Pengguna & persona

| Persona | Deskripsi | Kebutuhan utama |
|---------|-----------|-----------------|
| **Raka — Seller lulus** | Angkatan akhir, mau pindah dari kos di Cisitu dalam 2 minggu. Punya kasur, meja, kalkulator, buku Kalkulus. | Jual cepat tanpa ketik ulang; tidak mau nomor HP tersebar. |
| **Nadia — Maba** | Baru masuk TPB, butuh kalkulator scientific, jas lab, rak. Budget ketat. | Cari murah, dekat, bisa bandingkan; tidak tahu grup mana. |
| **Dimas — Penyedia jasa** | Buka jastip makanan Jatinangor–Ganesha & les Kalkulus. | Tawaran jasanya ditemukan orang yang butuh; dapat notifikasi saat ada yang cari. |
| **Sari — Pencari jasa** | Butuh tebengan ke Jatinangor Jumat sore / bantu angkut pindahan. | Cari cepat, lihat jadwal & tarif. |

Cakupan pilot: **peralatan kuliah, perabot kamar/kos, jasa umum antar-mahasiswa** (tebengan, jastip, les, angkut pindahan, print/jilid).

## 5. Fitur & requirement

Prioritas: **P0** = wajib demo v1 (30 Nov), **P1** = wajib rilis uji (16 Des), **P2** = setelah hackathon.

### F1. Ingest: share / paste → kartu (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F1.1 | Halaman `/new` dengan textarea paste besar + tombol "Rapikan" | P0 |
| F1.2 | PWA **Web Share Target**: dari WhatsApp → Share → Oper, teks langsung masuk `/new` | P0 (Android); iOS fallback paste |
| F1.3 | Satu pesan berisi banyak barang dipecah jadi banyak kartu draft | P0 |
| F1.4 | Ekstraksi field: judul, jenis (barang/jasa), kategori, harga (min/max/satuan/nego), kondisi (skala baku), cacat (list), lingkup jasa, lokasi, ketersediaan | P0 |
| F1.5 | Field yang tidak disebut ditandai **"Tidak disebut"** (unknown), **tidak boleh dikarang** | P0 |
| F1.6 | Kondisi dipetakan ke skala 6 tingkat (§5.8) + kutipan teks aslinya sebagai bukti | P0 |
| F1.7 | Layar review: seller bisa edit setiap kartu, hapus kartu, gabung/pisah | P0 |
| F1.8 | Agent bertanya field wajib yang kosong lewat chip pertanyaan ("Harga kasurnya berapa?") — bisa dilewati | P1 |
| F1.9 | Nomor HP/ID LINE di teks dideteksi, **dihapus dari kartu publik**, ditawarkan disimpan sebagai kontak privat | P0 |
| F1.10 | Fallback rule-based jika LLM gagal/timeout (> 10 dtk) — hasil tetap muncul, ditandai "dirapikan otomatis (mode dasar)" | P0 |
| F1.11 | Upload foto per kartu (maks 4) | P1 |
| F1.12 | Teks asli disimpan dan bisa dilihat di detail kartu ("Lihat pesan asli") | P0 |

### F2. Pencarian bahasa sehari-hari (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F2.1 | Satu search bar; input bebas Bahasa Indonesia/Inggris/campur, slang harga ("150rb", "1,2jt", "gocap") | P0 |
| F2.2 | Agent mengubah kueri → filter terstruktur (kata kunci, jenis, kategori, harga min/max, kondisi minimal, lokasi, urutan) | P0 |
| F2.3 | Filter hasil tafsiran ditampilkan sebagai **chip yang bisa dihapus/diubah** (transparan, bisa dikoreksi user) | P0 |
| F2.4 | Full-text + fuzzy (typo "kalkulaotr") | P0 |
| F2.5 | Feed default: terbaru per kategori, filter cepat (Barang / Jasa / kategori) | P0 |
| F2.6 | Fallback parser regex jika LLM gagal | P0 |
| F2.7 | Penanda kartu basi (> 30 hari tanpa konfirmasi) + seller diminta konfirmasi "masih ada?" | P1 |

### F3. Bandingkan (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F3.1 | Tombol "+ Bandingkan" di kartu; tray mengambang menampung **2–4 kartu** | P0 |
| F3.2 | Tabel berdampingan: harga, kondisi, cacat, lokasi, ketersediaan, umur posting | P0 |
| F3.3 | Nilai terbaik di tiap baris di-highlight (termurah, kondisi terbaik, terdekat); "Tidak disebut" tampil jelas, bukan kosong | P0 |
| F3.4 | Di mobile: swipe horizontal dengan kolom label lengket | P0 |

### F4. Kartu Dicari (wanted) & matching (P1, demo boleh happy-path)

| ID | Requirement | Prio |
|----|-------------|------|
| F4.1 | Saat hasil kosong/kurang: CTA "Jadikan kartu Dicari" — filter pencarian otomatis jadi isi kartu | P0 (demo) |
| F4.2 | Kartu Dicari punya halaman publik `/w/[slug]` dengan gambar OG + tombol "Salin untuk grup WA" (teks rapi + link) | P1 |
| F4.3 | Saat listing baru dipublikasikan → dicocokkan dengan Dicari yang masih terbuka → notifikasi ke pemilik Dicari | P0 (demo) |
| F4.4 | Saat Dicari dibuat → notifikasi ke penyedia yang punya listing aktif di kategori sama ("Ada yang cari jastip Jatinangor") | P1 |
| F4.5 | Dicari berlaku 120 hari default (melewati libur semester), bisa diperpanjang; pengingat 7 hari sebelum kedaluwarsa | P1 |
| F4.6 | Re-match harian (cron) untuk menangkap update harga/status | P1 |

### F5. Akun, kontak, keamanan (P0)

| ID | Requirement | Prio |
|----|-------------|------|
| F5.1 | Login email OTP/magic link; **posting & minta kontak** hanya untuk domain kampus (`@mahasiswa.itb.ac.id`, `@itb.ac.id`, dapat dikonfigurasi) | P0 |
| F5.2 | Jelajah & cari bisa tanpa login (mengurangi gesekan demo/maba) | P0 |
| F5.3 | Kontak seller (WA/LINE/IG) **disembunyikan**; buyer tekan "Minta kontak" | P0 |
| F5.4 | Seller pilih: auto-setujui (default) atau setujui manual; setelah disetujui buyer dapat tombol "Chat di WhatsApp" (deep link `wa.me` dengan pesan prefilled menyebut kartunya) | P0 |
| F5.5 | Lapor kartu (penipuan, barang terlarang, joki tugas/ujian) | P1 |
| F5.6 | Batas: maks 30 kartu aktif/user, 20 ingest/jam (anti-spam & biaya LLM) | P1 |

### F6. Kelola milik saya (P0)

- Daftar kartu saya: tandai **Dipesan / Terjual-Selesai / Aktifkan lagi**, edit, hapus.
- Daftar Dicari saya + match yang masuk.
- Inbox: notifikasi + permintaan kontak.

### F7. Notifikasi (P1)

| Kanal | Kapan | Prio |
|-------|-------|------|
| In-app (realtime badge + inbox) | Semua event | P0 |
| Web Push (PWA) | Match baru, permintaan kontak | P1 |
| Email (digest) | Match untuk Dicari yang berumur > 7 hari (user mungkin sudah tidak buka app — kasus "semester depan") | P1 |

### F8. Instrumentasi untuk uji 15 mahasiswa (P1)

Event yang dicatat (tabel `events`): `ingest_started`, `ingest_parsed`, `listing_published`, `search_performed`, `search_zero_result`, `compare_opened`, `contact_requested`, `wanted_created`, `match_notified`. Dipakai menghitung metrik §9.

### 5.8 Skala kondisi baku

| Nilai | Label UI | Contoh frasa sumber |
|-------|----------|---------------------|
| `new` | Baru | baru, segel, BNIB, belum dibuka |
| `like_new` | Seperti baru | mulus, 99%, jarang dipakai, like new |
| `good` | Baik | normal, pemakaian wajar, lecet halus pemakaian |
| `fair` | Cukup | ada lecet/penyok, ada minus, fungsi normal |
| `poor` | Perlu perbaikan | rusak sebagian, mati satu tombol, for parts |
| `unknown` | Tidak disebut | — |

Aturan: cacat yang disebut **selalu** dituliskan di `defects[]` terpisah dari kondisi; agent tidak boleh menaikkan kondisi di atas yang tersirat teks.

### 5.9 Taksonomi awal

**Barang:** Kalkulator & elektronik kuliah · Buku & diktat · Alat lab & gambar (jas lab, drawing pen, penggaris) · Perabot kos (kasur, meja, kursi, rak, lemari) · Peralatan kos (kipas, rice cooker, dispenser, setrika) · Sepeda & transportasi · Pakaian & atribut · Lainnya

**Jasa:** Tebengan · Jastip · Les/tutoring · Angkut barang/pindahan · Print & jilid · Lainnya
**Dilarang:** joki tugas/ujian/absen, obat keras, barang curian, akun/kredensial.

**Lokasi (ITB):** Kampus Ganesha · Kampus Jatinangor · Kampus Cirebon · Dago · Cisitu · Sekeloa · Tubagus Ismail · Pelesiran · Tamansari · Cigadung · Jatinangor (Sayang/Cikuda/Hegarmanah) · COD fleksibel · Lainnya (teks bebas)

## 6. User stories utama

1. Sebagai seller, saya share pesan "OPER BARANG PINDAHAN" berisi 5 barang dari WA ke Oper dan dapat 5 kartu yang sudah rapi, supaya tidak perlu ketik ulang.
2. Sebagai seller, saya ingin nomor WA saya tidak tampil publik, supaya tidak di-spam.
3. Sebagai buyer, saya ketik "kalkulator scientific di bawah 150rb deket kampus" dan langsung lihat yang cocok dengan filter yang bisa saya koreksi.
4. Sebagai buyer, saya bandingkan 3 kalkulator berdampingan dan lihat jelas mana yang tidak menyebut kondisi.
5. Sebagai maba, pencarian "rak buku kos Sekeloa" kosong; saya jadikan kartu Dicari dan dikabari saat bulan depan ada yang jual.
6. Sebagai penyedia jastip, saya dikabari saat ada yang mencari jastip searah rute saya.

## 7. Acceptance criteria kunci (demo v1)

- **AC1** Pesan berisi 5 barang bernomor menghasilkan 5 kartu; ≥ 90% field harga terisi benar pada golden set (§ARCHITECTURE eval).
- **AC2** Field yang tidak ada di teks bernilai `unknown`/`null`, **0 halusinasi harga** pada golden set.
- **AC3** Nomor HP di teks tidak muncul di kartu publik mana pun.
- **AC4** Kueri "kalkulator di bawah 150rb" menghasilkan chip filter `kategori: Kalkulator`, `harga ≤ 150.000`; hasil > 150.000 tidak muncul.
- **AC5** LLM dimatikan (env `AGENT_DISABLED=1`) → ingest dan search tetap berjalan via fallback.
- **AC6** Mempublikasikan listing yang cocok dengan Dicari terbuka memunculkan notifikasi in-app ke pemilik Dicari dalam < 5 detik.
- **AC7** Login dengan email non-kampus tidak bisa membuat kartu (diuji di level RLS, bukan hanya UI).
- **AC8** Share dari WhatsApp di Android (PWA terinstal) membuka `/new` dengan teks terisi.

## 8. Arah UX & visual ("cantik dan bisa dipakai")

- **Mobile-first** (mayoritas datang dari WA di HP). Bottom nav: Jelajah · Cari · **+ Oper** (tombol tengah menonjol) · Dicari · Saya.
- **Identitas:** "Oper" = mengoper barang ke adik tingkat. Nada ramah, Bahasa Indonesia santai-sopan.
- **Warna:** satu aksen hangat (mis. oranye-koral) + netral; kartu Barang vs Jasa dibedakan ikon & tint tipis, bukan warna mencolok.
- **Kartu:** judul, harga besar, badge kondisi, lokasi, umur posting. Field unknown = chip garis putus-putus "Tidak disebut" (bikin perbedaan Oper terlihat jelas saat demo).
- **Momen "wow" demo:** animasi satu pesan WA "terbelah" jadi beberapa kartu yang bermunculan berurutan (stagger).
- Komponen: shadcn/ui + Tailwind, font Plus Jakarta Sans/Inter, skeleton loading saat agent bekerja dengan teks progres ("Memisahkan 5 barang…").
- Aksesibilitas: kontras AA, target sentuh ≥ 44px, semua status tidak hanya dibedakan warna.

## 9. Metrik keberhasilan

Uji dengan 15 mahasiswa (within-subject: Oper vs. cari di grup WA dengan dataset sama):

| Metrik | Definisi | Target |
|--------|----------|--------|
| Finding success | % tugas cari yang berhasil menemukan tawaran sesuai kriteria | Oper ≥ 85%, ≥ +25 poin vs WA |
| Time to compare 3 | Detik dari mulai tugas sampai bisa menyebut 3 tawaran + harga + kondisi | Oper ≤ 50% waktu WA |
| Seller time to publish | Detik dari share/paste sampai semua kartu terbit | Median ≤ 60 dtk |
| Extraction accuracy | Akurasi per-field pada golden set 40 pesan | Harga ≥ 95%, kondisi ≥ 85%, split ≥ 95% |
| SUS | System Usability Scale | ≥ 75 |

Metrik produk pasca-pilot: listing aktif/minggu, % pencarian nol hasil → Dicari, % Dicari yang ter-match, waktu ke match.

## 10. Asumsi & risiko

| Risiko | Mitigasi |
|--------|----------|
| Volume posting rendah (katalog kosong) | Inti produk = ingest pesan yang **sudah ada** (biaya posting ≈ 0); seed demo realistis; kampanye "oper sebelum pulang" di akhir semester; kartu Dicari disebar ke grup = loop akuisisi |
| LLM salah ekstrak/halusinasi | Prompt "jangan mengarang" + skema strict + validasi Zod + review seller sebelum terbit + golden set eval |
| Biaya/latensi LLM | Model kecil, 1 call per ingest, cache search parse, fallback rule-based |
| Share target tidak ada di iOS | Paste fallback 1 tombol "Tempel dari clipboard" |
| Email OTP lambat/terbatas | SMTP kustom (Resend) sebelum demo; akun demo seed |
| Penipuan/barang terlarang | Email kampus wajib, lapor, moderasi kata kunci, kontak via permintaan |
| Privasi data mahasiswa | Kontak terpisah di tabel privat ber-RLS, retensi raw post 180 hari |

## 11. Ruang lingkup rilis

| Rilis | Tanggal | Isi |
|-------|---------|-----|
| **v1 Demo** | 30 Nov 2026 | F1 (P0), F2, F3, F5, F6, F4.1 + F4.3 happy path, seed data, PWA installable + share target |
| **v1.1 Uji** | 16 Des 2026 | F1.8, F1.11, F4 lengkap, F7, F8, lapor, rate limit, uji 15 mahasiswa |
| **v2** | 2027 | Bot WA/Telegram (forward ke bot), embedding search, multi-kampus, reputasi, mode "pindahan" bundling |

## 12. Kepatuhan & etika

- Oper hanya memproses pesan yang **di-share oleh pemiliknya**. Tidak ada scraping grup WA/X. Data dari X untuk riset (kuantifikasi masalah) hanya dihitung agregat, tidak dimasukkan ke katalog.
- Teks yang di-share bisa memuat data orang lain → agent membuang nomor HP/nama pihak ketiga dari kartu publik.
- Persetujuan eksplisit saat daftar: kartu publik, kontak privat, data uji dipakai untuk riset anonim.
