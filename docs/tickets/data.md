# Tiket Data dan Validasi (DA)

Data demo, data uji, skenario end-to-end, dan uji dengan pengguna nyata. Bagian ini yang menghasilkan bukti untuk kriteria
*Problem Fit*, *Validation & Impact*, dan angka di deck. Spesifikasi: [PRD § Validasi dan Dampak](../prd-oper-1.0.md#validasi-dan-dampak).

**Etika (wajib):** setiap peserta wawancara/uji memberi persetujuan. Data pribadi (nama, nomor) tidak disimpan di repo.
Kutipan dan nama usaha nyata hanya dipakai dengan izin tertulis. **Jangan mengarang angka.** Kalau n kecil, tulis n-nya.

| ID | Tiket | PIC | Est. | Prioritas | Target | Status |
|---|---|---|---|---|---|---|
| DA-01 | Tinjau seed demo | Hasri | 2 j | Must | Sab 12 | ☐ |
| DA-02 | Penyedia nyata masuk katalog (dengan izin) | Adhimas | 2 j | Should | Kam 17 | ☐ |
| DA-03 | Golden set pencarian + tugas asisten | Rusmin | 2 j | Must | Sab 12 | ☐ |
| DA-04 | Golden set balasan penyedia + deskripsi layanan | Rusmin | 2 j | Must | Min 13 | ☐ |
| DA-05 | Skenario E2E 10 kategori | Rusmin | 4 j | Must | Sel 15 | ☐ |
| DA-06 | Wawancara + uji penyedia (≥5) | Adhimas + Hasri | 6 j | Must | Sab 12–Rab 16 | ☐ |
| DA-07 | Uji peminta berpasangan | Hasri + Rusmin | 6 j | Must | Rab 16 | ☐ |
| DA-08 | Olah data + angka untuk deck | Hasri | 2 j | Must | Kam 17 | ☐ |
| DA-09 | Metrik waktu dari `job_events` | Rizain | 1 j | Should | Rab 16 | ☐ |

---

### DA-01 · Tinjau seed demo

- Pastikan ke-10 kategori punya ≥2 layanan dengan paket, tarif wajar, jadwal, dan area yang masuk akal untuk sekitar Ganesha. Sekarang: angkut 4, bersih 3, jahit 2, jastip 3, laundry 5, les 2, print 2, servis 4, tebengan 2, tukang 3 (dihitung dari kategori di `seed.ts`).
- Nama dan angka penyedia seed jelas fiktif dan diberi label di README.
- Siapkan data akun demo: Sari (Sekeloa), Laundry Bu Yati (Sekeloa–Cisitu) dengan 2 paket dan jadwal buka saat jam demo (Sab 19 Des pagi).
- Siapkan 3 kebutuhan contoh yang dipakai di skrip demo (laundry, servis laptop, angkut kos).

**Selesai jika**
- [ ] Setiap kategori lolos DA-05.
- [ ] Layanan Bu Yati **buka** pada Sab 19 Des pukul 08.00–12.00.

### DA-02 · Penyedia nyata masuk katalog (dengan izin)

**Bergantung:** DA-06, BE-04

- Penyedia yang diwawancarai dan setuju: profil dibuat bersama mereka (pakai draf AI), harga dicek langsung, badge "Diverifikasi tim Oper".
- Simpan bukti persetujuan (chat/foto formulir) di folder tim, **bukan** di repo.

**Selesai jika**
- [ ] ≥3 layanan nyata tampil di katalog dengan label yang membedakannya dari penyedia seed.

### DA-03 · Golden set pencarian + tugas asisten

- `eval/search.jsonl`: 40 query bahasa sehari-hari (gaul, salah ketik, campuran Inggris), tersebar di 10 kategori dan 8 area, dengan jawaban yang diharapkan (kategori, area, harga maks, jemput).
- `eval/assistant.jsonl`: 20 pertanyaan atas sekumpulan kartu (bandingkan harga, mana yang buka sekarang, mana yang jemput), dengan fakta yang boleh disebut.

**Selesai jika**
- [ ] Dua anggota tim lain meninjau dan menyetujui kunci jawabannya.

### DA-04 · Golden set balasan penyedia + deskripsi layanan

- `eval/offers.jsonl`: 20 balasan penyedia realistis (singkatan, "tergantung", harga per kg vs per paket, biaya jemput disebut/tidak, "besok bisa"), dengan kunci `total/earliest/pickup/unknown` per field.
- `eval/drafts.jsonl`: 20 deskripsi layanan bebas dengan kunci judul, kategori, paket, tarif, area, jadwal.
- Disusun dari pola chat nyata, **dianonimkan**.

**Selesai jika**
- [ ] Setiap contoh punya minimal satu field yang sengaja tidak disebut, untuk menguji "belum disebut".

### DA-05 · Skenario E2E 10 kategori

**Bergantung:** BE-01 … BE-15

- Satu skenario per kategori, dijalankan lewat API terhadap Neon branch tes: cari → tanya/posting → penawaran → terima → bayar langsung → mulai → selesai → konfirmasi → review → trust bertambah.
- Variasi: 3 skenario lewat papan Sekitar, 3 lewat Tanya ≤3, 2 lewat Pesan sekarang, 2 lewat chat langsung.
- Dijalankan di CI (BE-21), hasilnya masuk `/status` (FE-13).

**Selesai jika**
- [ ] 10/10 lulus di CI pada commit yang disubmit.

### DA-06 · Wawancara + uji penyedia (≥5)

**Menjawab:** Juri 2 ("sisi provider belum divalidasi langsung")

- Rekrut penyedia di sekitar Ganesha dari ≥3 kategori (mis. laundry, servis HP/laptop, angkut/jastip, print). Mulai menghubungi **hari ini**.
- Wawancara 15 menit: cara menerima pesanan sekarang, pertanyaan berulang per minggu, pernah salah paham harga/jadwal, apa yang membuat mau/tidak mau memakai aplikasi.
- Uji tugas 10 menit di aplikasi: buat profil dari cerita bebas (catat waktu), balas satu kebutuhan dengan kartu penawaran, selesaikan job, isi SUS.
- Tanyakan kesediaan ikut pilot dan dipublikasikan (DA-02).

**Selesai jika**
- [ ] ≥5 sesi tercatat di lembar tim (anonim): kategori, waktu membuat profil, berhasil/tidak, SUS, kutipan (dengan izin).

### DA-07 · Uji peminta berpasangan

- Target 15, minimal 8 peserta, ≥3 non-mahasiswa. Dua tugas setara (mis. "laundry 3 kg dijemput hari ini" dan "servis laptop besok"), urutan kondisi diacak: (A) grup WA/Google Maps seperti biasa, (B) Oper.
- Ukur: berhasil menemukan penyedia yang cocok, waktu sampai shortlist 3 penyedia, SUS untuk Oper.
- Untuk kondisi A, siapkan "grup WA tiruan" berisi posting yang sama isinya dengan katalog supaya adil.

**Selesai jika**
- [ ] Data mentah di lembar tim, n dicatat, keterbatasan ditulis.

### DA-08 · Olah data + angka untuk deck

**Bergantung:** DA-06, DA-07, AG-05

- Satu tabel ringkas: keberhasilan, waktu median, SUS, waktu publikasi penyedia, akurasi eval. Bandingkan dengan target di PRD, termasuk yang tidak tercapai.
- Satu slide hasil + satu kalimat keterbatasan (*"small pilot, not statistically conclusive"*).

**Selesai jika**
- [ ] Angka di deck, README, dan `/status` sama persis.

### DA-09 · Metrik waktu dari `job_events`

**Bergantung:** BE-10

- Query/skrip: waktu sampai penawaran pertama, waktu sampai kesepakatan, waktu sampai selesai, % kebutuhan yang terjawab. Dipakai untuk sesi uji dan sebagai bukti bahwa metrik pilot bisa diukur.

**Selesai jika**
- [ ] Skrip `npm run metrics` mencetak ringkasan dari data uji.
