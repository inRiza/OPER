# Arsitektur Oper

Oper berjalan sebagai satu aplikasi Next.js. Antarmuka dan route handler berada di workspace yang sama. Katalog simulasi, aturan pencarian, dan fungsi pendukung AI berasal dari dua paket TypeScript yang dipakai oleh aplikasi.

| Workspace | Tanggung jawab |
| --- | --- |
| [`oper-fe`](../oper-fe/) | Antarmuka React, route handler Next.js, peta, dan penyimpanan status demo di browser. |
| [`oper-be`](../oper-be/) | Kategori, area, jadwal, katalog simulasi, dan aturan penyaringan jasa. |
| [`oper-agent`](../oper-agent/) | Penguraian kueri, rekomendasi, pembuatan draf, pemeriksaan tarif, dan cadangan berbasis aturan. |

## Cara pencarian bekerja

1. Route `/api/search` mengubah kebutuhan yang ditulis pengguna menjadi filter melalui mesin aturan atau model OpenAI.
2. Agen Cari menyaring katalog di browser berdasarkan kategori, area, dan filter lain yang tersedia. Hasil ditampilkan menurut jarak perkiraan dengan mempertimbangkan penyedia yang disimpan pengguna.
3. Route `/api/agent` menyusun rekomendasi dari kandidat yang dikirim antarmuka. Nomor pada rekomendasi mengacu pada kartu jasa dan pin yang sama.
4. Pengguna dapat membuka profil, memulai chat, atau menekan **Pesan sekarang** dari kartu hasil. Agen juga dapat menyiapkan pertanyaan untuk maksimal tiga penyedia yang dipilih pengguna.

Tarif pada kartu adalah tarif mulai. Detail tarif, satuan, dan syarat ditampilkan pada paket di profil jasa. Jam buka berasal dari jadwal pada katalog.

## Route handler

| Route | Fungsi |
| --- | --- |
| `POST /api/search` | Menguraikan kueri menjadi filter pencarian. |
| `POST /api/agent` | Menyusun rekomendasi berkutipan di Agen Cari. |
| `POST /api/assistant` | Menjawab pertanyaan berdasarkan data jasa yang ditampilkan. |
| `POST /api/need-card` | Merapikan kebutuhan menjadi kartu yang dapat diperiksa pengguna. |
| `POST /api/services/draft` | Menyiapkan draf profil jasa dan paket. |

## Data dan layanan pihak ketiga

- Percakapan, preferensi, pesanan, dan perubahan katalog demo tersimpan di `localStorage`. Data awal berasal dari [katalog simulasi](../oper-be/src/seed.ts). Penyimpanan bersama dan komunikasi lintas perangkat merupakan rencana pengembangan.
- [Leaflet](https://leafletjs.com/) menampilkan peta dari [OpenStreetMap](https://www.openstreetmap.org/copyright). [OSRM](https://project-osrm.org/) menghitung rute. Jika GPS diaktifkan, permintaan rute dapat menyertakan koordinat pengguna. Pin penyedia memakai lokasi perkiraan dan pergerakan pada layar pesanan disimulasikan.
- Integrasi OpenAI bersifat opsional. Mesin aturan menangani fungsi AI saat model dimatikan atau kunci API kosong. Alur pembuatan draf menyamarkan pola kontak yang dikenali sebelum mengirim masukan ke model. Pemeriksaan nominal tarif berlaku pada teks akhir rekomendasi.

Lihat [alur penggunaan](FLOWS.md) dan [panduan menjalankan demo](../README.md#jalankan-demo).
