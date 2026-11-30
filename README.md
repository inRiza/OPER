# Oper

![Demo Oper menampilkan pencarian jasa di peta, papan kebutuhan, kartu penawaran, dan status pesanan.](docs/screenshots/oper-demo.gif)

**Temukan jasa di sekitar dan catat kesepakatannya dalam satu percakapan.**

Oper membantu warga, mahasiswa, dan usaha kecil menemukan jasa sehari-hari seperti laundry, angkut pindahan, serta servis. Tulis kebutuhan dengan bahasa sehari-hari, lihat tarif dan area layanan, lalu hubungi penyedia. Jika pilihan di katalog belum sesuai, pasang permintaan di papan **Sekitar** agar penyedia bisa menawarkan bantuan.

Prototipe mengambil contoh kawasan sekitar **ITB Ganesha dan Jatinangor**.

**Coba langsung:** [operin.vercel.app](https://operin.vercel.app) · masuk instan dengan akun demo lewat [operin.vercel.app/masuk?demo=sari](https://operin.vercel.app/masuk?demo=sari)

[Jalankan demo lokal](#jalankan-demo) · [Lihat galeri](docs/SCREENSHOTS.md) · [Baca arsitektur](docs/ARCHITECTURE.md)

## Cara kerja

| Langkah | Pengalaman di Oper |
| --- | --- |
| **Cari jasa** | Agen Cari menampilkan penyedia sekitar di peta. Setiap nomor pada rekomendasi terhubung dengan kartu jasa yang memuat jarak perkiraan dan tarif mulai. |
| **Pasang kebutuhan** | Peminta menerbitkan kartu berisi pekerjaan, area, waktu, dan anggaran. Penyedia dapat menanggapinya lewat chat. |
| **Sepakati penawaran** | Kartu penawaran mencatat tarif, jadwal, dan syarat. Peminta meninjau lalu menerima penawaran yang dipilih. |
| **Pantau pesanan** | **Pesan sekarang** memperlihatkan alur penerimaan dan status pesanan. Simulasi rute tersedia untuk jasa yang mendatangi peminta. |

Penyedia juga dapat menyusun profil dari deskripsi singkat, lalu memeriksa dan mengubah paket, tarif, dan jadwal sebelum menerbitkannya. Lihat [alur penggunaan](docs/FLOWS.md) untuk langkah per layar.

## Status prototipe

Pencarian, profil jasa, kartu kebutuhan, dan alur pesanan dapat dicoba dengan data simulasi. Balasan penyedia, verifikasi nomor, rekam jejak, dan pelacakan perjalanan memakai data atau perilaku demo. Perubahan disimpan di browser. Penyimpanan bersama, akun terverifikasi, dan chat antarperangkat termasuk rencana pengembangan. Pembayaran berlangsung di luar Oper.

## Jalankan demo

Versi produksi tersedia di [https://operin.vercel.app](https://operin.vercel.app) tanpa instalasi. Akun demo memakai kata sandi `oper2026`. Untuk menjalankan di komputer sendiri, gunakan **Node.js 22** dan **npm**. Jalankan dari direktori utama repo.

```bash
npm ci
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000), pilih **Coba sekarang**, lalu masuk dengan salah satu akun demo. Mesin aturan dapat digunakan langsung. Untuk mencoba model OpenAI, salin [`oper-fe/.env.example`](oper-fe/.env.example) ke `oper-fe/.env.local` dan isi `OPENAI_API_KEY`.

| Workspace | Isi |
| --- | --- |
| [`oper-fe`](oper-fe/) | Antarmuka web dan route handler Next.js. |
| [`oper-be`](oper-be/) | Data simulasi, kategori, area layanan, dan pencarian. |
| [`oper-agent`](oper-agent/) | Penguraian kueri, rekomendasi, dan pembuatan draf. |

## Kredit

Oper dikembangkan oleh **Gedagedigedagedahack** untuk GDGoC ITB STACK 2026, Case 2 *Stronger Communities and Everyday Services*. Konsep pertukaran lokal terinspirasi dari ZonaUang (2025), dan rujukan bernomor pada rekomendasi terinspirasi dari [alphaXiv](https://www.alphaxiv.org/).

Peta memakai data [OpenStreetMap](https://www.openstreetmap.org/copyright) dan rute dari [OSRM](https://project-osrm.org/). ChatGPT membantu penyuntingan proposal dan dokumentasi. ImageGen digunakan untuk ilustrasi sampul proposal. Codex membantu penataan dokumentasi publik dan penyusunan GIF demo dari tangkapan layar Oper.
