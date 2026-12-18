# Tiket Frontend (FE)

Halaman dan komponen di `oper-fe/src`. UI berbahasa Indonesia. Spesifikasi: [PRD § Spesifikasi Frontend](../prd-oper-1.0.md#spesifikasi-frontend).

Prinsip yang berlaku di semua tiket FE:
- Setiap aksi penting (kirim penawaran, terima, bayar, konfirmasi) punya konfirmasi dan feedback yang jelas. Error 409/422 dari server ditampilkan sebagai kalimat, bukan kode.
- Tombol aksi hanya tampil untuk pihak yang berhak, tapi server tetap yang memutuskan.
- Apa pun yang masih simulasi memakai `SimulatedBadge` (FE-15).

| ID | Tiket | PIC | Est. | Prioritas | Target | Status |
|---|---|---|---|---|---|---|
| FE-01 | Klien API + SWR, pecah `store.tsx` | Hasri | 6 j | Must | Min 13–Sen 14 | ☐ |
| FE-02 | Login, daftar, akun demo ke Auth.js | Hasri | 2 j | Must | Min 13 | ☐ |
| FE-03 | Chat dan inbox tersinkron | Adhimas | 3 j | Must | Sen 14 | ☐ |
| FE-04 | Timeline job + pembukaan kontak | Adhimas | 3 j | Must | Sel 15 | ☐ |
| FE-05 | Pesanan langsung dua sisi | Adhimas | 2 j | Must | Sel 15 | ☐ |
| FE-06 | Panel pembayaran | Hasri | 3 j | Must (langsung) / Should (sandbox) | Kam 17 | ☐ |
| FE-07 | Review: form, daftar, balasan | Hasri | 3 j | Must | Rab 16 | ☐ |
| FE-08 | Laporan Perbandingan | Hasri | 5 j | Should | Sel 15 | ☐ |
| FE-09 | Dasbor penyedia `/provider` | Hasri | 3 j | Should | Rab 16 | ☐ |
| FE-10 | Kelola layanan: edit, jeda, kuota | Hasri | 3 j | Should | Kam 17 | ☐ |
| FE-11 | Peringatan keamanan + laporkan | Adhimas | 1 j | Should | Rab 16 | ☐ |
| FE-12 | State loading/kosong/error + aksesibilitas | Hasri | 4 j | Should | Rab 16 | ☐ |
| FE-13 | `/status` + hasil eval | Rusmin | 3 j | Should | Kam 17 | ☐ |
| FE-14 | Pengalih akun demo | Hasri | 1 j | Could | – | ☐ |
| FE-15 | `SimulatedBadge` konsisten | Hasri | 1 j | Must | Sel 15 | ☐ |
| FE-16 | Telusuri manual jadi default di `/search` | Adhimas | 2 j | Must | Sel 15 | ◐ |
| FE-17 | Panel pekerjaan: bayar → kerjakan → konfirmasi | Adhimas | 2 j | Must | Sel 15 | ◐ |
| FE-18 | Profil penyedia ala Instagram `/p/[id]` | Adhimas | 3 j | Should | Rab 16 | ◐ |
| FE-19 | Agenda: tugas/jadwal/log penyedia, rencana peminta | Adhimas | 4 j | Should | Rab 16 | ◐ |
| FE-20 | Landing & tema bersih: hero peta + HP demo, foto kategori | Adhimas | 4 j | Should | Rab 16 | ◐ |
| FE-21 | Pendaftaran penyedia 6 langkah + kelengkapan | Hasri | 5 j | Must | Sen 14 | ☐ |

---

### FE-01 · Klien API + SWR, pecah `store.tsx`

**Bergantung:** BE-04, BE-05, BE-06 (kontrak boleh dipakai sebelum API selesai, dengan mock)

- Tambah `swr`. Buat `lib/api.ts` (fetcher bertipe, error 401/403/409/422 menjadi objek error yang bisa dibaca UI).
- Pecah `lib/store.tsx` (448 baris): yang tetap lokal hanya preferensi UI (tema, model, area, sidebar). Semua data (layanan, kebutuhan, percakapan, penawaran, job, pesanan) lewat hook: `useServices`, `useNeeds`, `useInbox`, `useConversation`, dsb.
- Fungsi aksi (`postNeed`, `offerHelp`, `sendText`, `myQuote`, `acceptQuote`, `moveJob`, `giveFeedback`, `publishService`, `placeOrder`) memanggil API lalu `mutate()`.
- Hapus `simReply` dan auto-accept di client. Simulasi penyedia seed pindah ke server (AG-04).

**Selesai jika**
- [ ] Tidak ada data transaksi yang tersimpan di `localStorage`.
- [ ] Semua halaman yang ada tetap berfungsi dengan data dari DB.
- [ ] `npm run typecheck` dan `lint` bersih.

### FE-02 · Login, daftar, akun demo ke Auth.js

**Bergantung:** BE-03

- `/masuk` memakai Auth.js. `/masuk?demo=sari` dan `?demo=yati` login sekali klik.
- Guard layout `(app)` memakai sesi server, bukan state lokal.

**Selesai jika**
- [ ] Refresh halaman tidak mengeluarkan user; logout membersihkan sesi.

### FE-03 · Chat dan inbox tersinkron

**Bergantung:** BE-06, FE-01

- `/chat/[id]`: SWR `refreshInterval: 2500`, `refreshWhenHidden: false`, cursor `after=lastSeq`; pesan optimistik dengan id dari `crypto.randomUUID()`; status "terkirim/gagal, coba lagi".
- `/chat` dan badge di navigasi: `useInbox` dengan interval 10 detik; tandai dibaca saat percakapan dibuka.
- Kartu penawaran membaca status dari server (`sent/accepted/declined/superseded/expired`).

**Selesai jika**
- [ ] Pesan dari HP muncul di laptop ≤3 detik, dan sebaliknya.
- [ ] Mode pesawat → kirim → online lagi: pesan terkirim sekali, tidak dobel.

### FE-04 · Timeline job + pembukaan kontak

**Bergantung:** BE-09, BE-10

- Komponen `JobTimeline`: langkah job + pembayaran, waktu, aktor. Tombol hanya untuk pihak yang berhak (penyedia: Mulai, Selesai; peminta: Konfirmasi, Laporkan masalah).
- Komponen `ContactReveal`: kartu "Kontak dibuka pukul …", nomor, tombol wa.me dengan pesan awal berisi ringkasan job.
- Hapus tombol "🧪 Simulasikan: penyedia mulai/selesai" untuk percakapan dengan penyedia berakun. Tetap ada (berlabel) untuk penyedia seed.
- Error 409 saat "Terima": tampilkan *"Penawaran ini sudah tidak tersedia"* / *"Kebutuhan ini sudah disepakati dengan penyedia lain"* lalu segarkan.

**Selesai jika**
- [ ] Demo "klik Terima bersamaan di dua perangkat" menampilkan satu sukses dan satu pesan jelas.
- [ ] Kontak terlihat di kedua layar dengan jam yang sama.

### FE-05 · Pesanan langsung dua sisi

**Bergantung:** BE-11

- Peminta: "Pesan sekarang" → status menunggu penyedia (hitung mundur 15 menit) → diterima/ditolak/kedaluwarsa.
- Penyedia: kartu pesanan masuk dengan **Terima / Tolak** di inbox dan dasbor.
- `/order/[id]`: status dari server; peta pergerakan tetap simulasi dengan `SimulatedBadge`.

**Selesai jika**
- [ ] Pesanan dari HP muncul di laptop penyedia dan bisa diterima/ditolak.

### FE-06 · Panel pembayaran

**Bergantung:** BE-13 (langsung), BE-14 (sandbox)

- Setelah `agreed`, peminta memilih **Bayar langsung ke penyedia** atau **Bayar lewat Oper (dana ditahan)** dengan badge **Sandbox**.
- Bayar langsung: tombol "Sudah bayar" (peminta) dan "Uang diterima" (penyedia).
- Lewat Oper: buka Snap/checkout sandbox → kembali ke chat → status "Dana ditahan" → "Dilepas" setelah konfirmasi.

**Selesai jika**
- [ ] Status pembayaran tampil sama di kedua akun.
- [ ] Kalimat penjelas: *"Mode sandbox, tidak ada uang sungguhan yang berpindah."*

### FE-07 · Review: form, daftar, balasan

**Bergantung:** BE-15

- Setelah `confirmed`: bintang 1–5, tag (tepat waktu, harga sesuai, ramah, rapi), komentar opsional. Menggantikan form "terpenuhi?/rekomendasikan?".
- `/s/[id]`: rata-rata, jumlah review, daftar review terbaru + balasan penyedia.
- Penyedia: tombol "Balas" sekali per review.

**Selesai jika**
- [ ] Review baru langsung tampil di profil layanan dari akun mana pun.

### FE-08 · Laporan Perbandingan

**Bergantung:** AG-01, BE-07 · **Mengembangkan:** `AskFlow.tsx`

- `/compare/[id]` (atau panel di `/search` setelah Tanya ≤3): `CompareTable` dengan kolom per penyedia: total, termasuk, paling cepat, jarak, trust.
- Sel `unknown` tampil "Belum disebut". Peringkat hanya untuk penawaran yang setara (aturan di [PRD § Kesetaraan](../prd-oper-1.0.md#kesetaraan-di-laporan-perbandingan)); yang lain di bawah dengan alasannya.
- Preset: Termurah / Tercepat / Paling direkomendasikan.
- Setiap angka bisa diklik dan menyorot pesan sumbernya.
- Tombol "Tanyakan yang belum disebut" → draf pertanyaan (AG-02) → user setujui → kirim (sekali per penyedia).
- Tombol "Pilih" → alur terima atomik yang sama (FE-04).

**Selesai jika**
- [ ] Tiga balasan (minimal satu dari penyedia berakun) tersusun di tabel dalam ≤5 detik setelah balasan terakhir.
- [ ] Tidak ada angka di tabel yang tidak berasal dari pesan penyedia.

### FE-09 · Dasbor penyedia `/provider`

**Bergantung:** BE-06, BE-10, BE-11, BE-13

- Tab **Masuk** (pertanyaan, kebutuhan cocok, pesanan menunggu), **Berjalan** (`agreed/in_progress/done`), **Selesai** (`confirmed` + review).
- Ringkasan: pendapatan bulan ini (diterima langsung + dilepas), job selesai, rating. Toggle buka/tutup.
- Ganti peran ke penyedia mengarahkan ke `/provider` (sekarang ke `/feed`).

**Selesai jika**
- [ ] Bu Yati bisa menjalankan seluruh sisi penyedia dari `/provider` tanpa mencari-cari menu.

### FE-10 · Kelola layanan

**Bergantung:** BE-04

- `/me/services/[id]`: edit judul, paket, tarif, area, jadwal, syarat; jeda/aktifkan; kuota per hari.
- Layanan yang dijeda diberi label di daftar layanan penyedia.

**Selesai jika**
- [ ] Layanan yang dijeda hilang dari pencarian peminta dalam ≤10 detik.

### FE-11 · Peringatan keamanan + laporkan

**Bergantung:** BE-17

- `SafetyNotice` di bawah pesan yang punya `flags`: penjelasan singkat + tombol "Laporkan".

### FE-12 · State loading/kosong/error + aksesibilitas

- Skeleton saat memuat, state kosong yang menjelaskan langkah berikutnya, state error dengan tombol coba lagi, di semua daftar (beranda, search, feed, chat, provider).
- Kontras AA, target sentuh ≥44 px, `aria-label` untuk tombol ikon, fokus keyboard terlihat, urutan tab masuk akal.
- Uji cepat dengan Lighthouse (aksesibilitas ≥90) di halaman utama.

**Selesai jika**
- [ ] Lighthouse accessibility ≥90 di `/beranda`, `/search`, `/chat/[id]`, `/provider`.

### FE-13 · `/status` + hasil eval

**Bergantung:** BE-21, AG-05

- Halaman status yang ada diperluas: fitur (✅ jalan / 🧪 simulasi / 🗓 rencana) + hasil tes dan eval terbaru (lulus/gagal/belum dijalankan, tanggal, tautan CI).
- Data dari file JSON hasil CI/eval yang di-commit atau diunggah saat build.

**Selesai jika**
- [ ] Juri bisa membuka `/status` dan melihat tes concurrency, tes akses, E2E 10 kategori, dan eval agen beserta tanggalnya.

### FE-14 · Pengalih akun demo (Could)

- Menu di topbar khusus akun demo: pindah Sari ↔ Bu Yati tanpa password. Mati jika `DEMO_ACCOUNTS=off`.

### FE-15 · `SimulatedBadge` konsisten

- Satu komponen dipakai di: balasan penyedia seed, pergerakan peta di `/order`, pembayaran sandbox, angka seed (job selesai, waktu balas) penyedia fiktif.

**Selesai jika**
- [ ] Setiap bagian yang disebut "simulasi" di README punya badge di app.

### FE-16 · Telusuri manual jadi default di `/search`

Dari uji internal 13 Des: pencarian terlalu didorong ke agen. Agen = bantuan tambahan.

- Segmented **Telusuri | Agen Cari** di atas `/search`. Default Telusuri; `?q=` dari beranda tetap membuka agen.
- Telusuri: kotak kata kunci, chip kategori, area (default area pengguna + tetangga), harga maks, buka sekarang, antar-jemput, urutan *Terdekat / Termurah / Rating*. Hasil instan (pakai `searchServices` + filter), tanpa langkah agen.
- State kosong mengarah ke "Posting kebutuhan" dan "Tanya Agen Cari".

**Selesai jika**
- [ ] Pengguna bisa menemukan jasa tanpa mengetik kalimat dan tanpa menunggu agen.
- [ ] Setiap filter mengubah hasil seketika; jumlah hasil terlihat.

### FE-17 · Panel pekerjaan: bayar → kerjakan → konfirmasi

Dari uji internal 13 Des: setelah penawaran diterima, tidak jelas sudah bayar atau belum dan kapan selesai.

- Panel di atas chat setelah `agreed`: langkah **Disepakati → Dibayar → Dikerjakan → Selesai → Dikonfirmasi** + baris status pembayaran.
- Satu tombol aksi berikutnya per peran. Peminta: *Bayar langsung (tandai sudah bayar)* atau *Bayar lewat Oper* (badge Sandbox), lalu *Konfirmasi selesai & beri ulasan* (★1–5 + tag + komentar). Penyedia: *Konfirmasi uang diterima*, *Mulai kerjakan*, *Tandai selesai*.
- Setiap langkah juga menulis pesan sistem di chat.

**Selesai jika**
- [ ] Dari layar chat saja, kedua pihak tahu status bayar dan langkah berikutnya.
- [ ] Ulasan hanya bisa dikirim setelah pekerjaan selesai, satu per job, dan muncul di profil penyedia.

### FE-18 · Profil penyedia ala Instagram `/p/[id]`

Dari uji internal 13 Des: jasa ini berbasis kepercayaan; peminta ingin melihat riwayat dan foto hasil kerja sebelum menerima.

- Header: avatar, nama, verifikasi, angka (job selesai, rating, % rekomendasi), waktu balas, bergabung.
- Tab **Hasil kerja** (grid 3 kolom, tiap tile ada keterangan + kategori; seed = contoh 🧪), **Ulasan**, **Layanan**.
- Tautan "Lihat profil & ulasan" di kartu penawaran yang belum diputuskan, kepala chat, dan halaman layanan.

**Selesai jika**
- [ ] Dari kartu penawaran, peminta bisa membuka profil dan kembali ke chat dalam dua ketukan.
- [ ] Ulasan baru dari FE-17 langsung tampil di profil.

### FE-19 · Agenda `/agenda`

Dari uji internal 15 Des: penjual perlu melihat log, tugas, dan jadwalnya; pembeli perlu bisa merencanakan kebutuhan.

- Penyedia: tab Tugas, Jadwal (strip 7 hari, jam buka, pekerjaan dari kartu penawaran), Log aktivitas; ringkasan pendapatan, selesai, rating.
- Peminta: Rencana dengan tanggal, jam, budget, catatan, ulang mingguan; tombol Cari penyedia dan Posting kebutuhan dari tiap rencana; contoh rencana.

**Selesai jika**
- [ ] Penawaran "Besok 08.30" yang diterima muncul di jadwal penyedia pada hari dan jam yang benar.
- [ ] Rencana mingguan muncul di setiap minggu sesudah tanggal mulainya.
- [ ] Tugas penyedia berubah mengikuti status pekerjaan di chat.

### FE-20 · Landing dan tema bersih

- Satu huruf Plus Jakarta Sans, token warna baru, tanpa efek kertas/selotip/stempel di seluruh aplikasi.
- Hero: peta OSM diredam + pin tarif berfoto, HP demo layar Cari (data seed), kolom cari ke demo. Bagian kategori dengan foto Unsplash.

**Selesai jika**
- [ ] Hero rapi di 375 px dan 1366 px, isi layar HP tidak terpotong.
- [ ] Peta tetap tampil tanpa API key.
### FE-21 · Pendaftaran penyedia 6 langkah + kelengkapan

**Bergantung:** BE-22, AG-08, AG-09 (boleh mulai dengan mock)

Spesifikasi: [PRD § Pendaftaran Penyedia dan Knowledge Base Agen](../prd-oper-1.0.md#pendaftaran-penyedia-dan-knowledge-base-agen).

- `/me/services/new` menjadi wizard: (1) akun + persetujuan tampil publik, (2) profil penyedia, (3) cerita bebas/tempel promosi → draf, (4) lengkapi yang belum disebut sebagai kolom jawab cepat, (5) FAQ usulan, (6) uji agen + terbit.
- Semua nilai dari AI ditandai "dari draf" sampai penyedia menyimpan langkahnya; tidak ada auto-terbit.
- Tidak ada kolom nomor WA. Teks bantuan: "Peminta akan menghubungimu lewat chat Oper."
- Kartu kelengkapan di layar tinjau dan di `/provider`: *"Agen bisa menjawab n dari 7 pertanyaan umum"*, dengan tombol ke field yang kosong.
- Di uji agen, jawaban "belum disebut" punya tombol **Isi sekarang** yang membuka field terkait.

**Selesai jika**
- [ ] Penyedia baru dari HP bisa terbit dalam ≤3 menit (diukur di DA-06).
- [ ] Setelah terbit, layanan dikutip Agen Cari di akun lain dengan isian yang baru diisi.
- [ ] Mengosongkan biaya tambahan menghasilkan "belum disebut", memilih "tidak ada" menghasilkan "tidak ada biaya tambahan".
