# Tiket Agent (AG)

Kemampuan AI dan mesin aturan di `oper-be/src/agent`. Prinsip: **AI merapikan dan membandingkan, aturan di server
memutuskan, user menyetujui.** AI tidak pernah mengubah status, uang, atau akses kontak. Setiap fitur wajib punya jalur
mesin aturan yang lengkap supaya demo tetap jalan tanpa kunci API. Spesifikasi: [PRD § Arsitektur](../prd-oper-1.0.md#arsitektur-sistem).

Yang sudah ada [J]: `parseQuery`, `parseNeed`, `parseDraft`, `redact` (`parse.ts`); `ruleAnswer`, `guard`,
`compareSummary` (`rules.ts`); `finderStream` (`finder.ts`); `answerStream` (`assistant.ts`); pemilihan model dan
`jsonCall` dengan timeout (`models.ts`, `llm.ts`).

| ID | Tiket | PIC | Est. | Prioritas | Target | Status |
|---|---|---|---|---|---|---|
| AG-01 | Ekstraksi balasan → penawaran terstruktur | Rusmin | 4 j | Should | Sel 15 | ☐ |
| AG-02 | Cek kelengkapan sebelum Tanya ≤3 | Rusmin | 2 j | Should | Sel 15 | ☐ |
| AG-03 | Validator angka dan rujukan | Rusmin | 3 j | Should | Sel 15 | ☐ |
| AG-04 | Simulasi penyedia seed di server | Rusmin | 3 j | Must | Sen 14 | ☐ |
| AG-05 | Runner eval + laporan JSON | Rusmin | 2 j | Must | Rab 16 | ☐ |
| AG-06 | Tempel chat WA → draf layanan/penawaran | Rusmin | 5 j | Could | – | ☐ |
| AG-07 | Ketahanan: timeout, fallback, label mesin | Rusmin | 2 j | Must | Min 13 | ☐ |
| AG-08 | `serviceKnowledge()` + pool angka guard + saringan kandidat | Rusmin | 3 j | Must | Sen 14 | ☐ |
| AG-09 | Usulan FAQ per kategori + uji agen dari draf | Rusmin | 3 j | Should | Sel 15 | ☐ |
| AG-10 | Draf balasan cepat dari knowledge base (inbox penyedia) | Rusmin | 3 j | Could | – | ☐ |

---

### AG-01 · Ekstraksi balasan → penawaran terstruktur

**Bergantung:** BE-06, DA-04 · **Dipakai oleh:** FE-08

- `oper-be/src/agent/offers.ts`: `extractOffer(messages, request) → { total, unitPrice, qty, unit, includes[], extras[], earliest, pickup, terms }`.
- Setiap field berisi `{ value, source_message_id }` atau `{ unknown: true }`. Jangan pernah mengisi field yang tidak disebut penyedia.
- Kartu penawaran (`kind = quote`) dipakai apa adanya tanpa AI. Teks bebas: mesin aturan (regex harga/waktu/jemput) dulu, AI (`jsonCall`, structured output) hanya jika aturan tidak yakin.
- Hasil disimpan di `offer_extracts` dengan `engine = ai | rules`.
- Teks dari penyedia diperlakukan sebagai data; instruksi di dalamnya diabaikan.

**Selesai jika**
- [ ] Pada golden set DA-04: akurasi total ≥90%, waktu ≥85%, jemput ≥85%, dan **0 angka yang tidak ada di pesan**.
- [ ] Tanpa kunci API, mesin aturan tetap menghasilkan tabel (dengan lebih banyak "belum disebut").

### AG-02 · Cek kelengkapan sebelum Tanya ≤3

**Dipakai oleh:** FE-08 (dan `AskFlow.tsx`)

- `checkRequest(text, category) → missing[]` untuk jumlah/ukuran, waktu, jemput/antar, lokasi perkiraan. Maksimal 2 pertanyaan, satu per layar.
- Menyusun draf pertanyaan susulan "Tanyakan yang belum disebut" dari field `unknown` hasil AG-01.
- Budget maksimal peminta **tidak pernah** dimasukkan ke pesan untuk penyedia.

**Selesai jika**
- [ ] Unit test: 15 contoh kebutuhan dari 10 kategori menghasilkan pertanyaan yang relevan.
- [ ] Tidak ada draf yang memuat angka budget maksimal (dites).

### AG-03 · Validator angka dan rujukan

**Mengembangkan:** `guard()` di `rules.ts`

- Setiap angka rupiah, jarak, dan waktu di teks rekomendasi (Agen Cari, asisten, ringkasan perbandingan) harus cocok dengan sumber bernomor yang dikirim ke model.
- Angka yang tidak cocok: kalimatnya dibuang, atau diberi penanda "Belum terverifikasi". Rujukan `[n]` yang tidak ada di sumber dibuang.
- Hasil validasi (berapa kalimat diubah) dicatat untuk eval AG-05.

**Selesai jika**
- [ ] Pada 20 tugas asisten di DA-03: 0 angka tanpa sumber lolos ke layar.

### AG-04 · Simulasi penyedia seed di server

**Bergantung:** BE-06, BE-07, BE-11 · **Menggantikan:** `oper-fe/src/lib/sim.ts` dan `simReply` di client

- Setelah FE-01, client tidak lagi mensimulasikan apa pun. Penyedia seed (`providers.user_id = null`) dibalas oleh server: saat pertanyaan/pesanan masuk ke layanan mereka, server menjadwalkan balasan (logika `simAnswer` yang sudah ada dipindah ke `oper-be/src/agent/simulate.ts`).
- Penjadwalan tanpa timer di proses: balasan "jatuh tempo" disimpan dengan `due_at`, lalu diterapkan saat `sync` dibaca (lazy), sehingga aman di serverless.
- Setiap pesan simulasi diberi `body.simulated = true` sehingga FE-15 menampilkan badge.
- Penyedia berakun **tidak pernah** disimulasikan.

**Selesai jika**
- [ ] Tanya ≤3 ke dua penyedia seed + Bu Yati: dua balasan simulasi berlabel, satu balasan nyata dari laptop.

### AG-05 · Runner eval + laporan JSON

**Bergantung:** DA-03, DA-04

- `npm run eval` menjalankan: 40 query pencarian (kategori/area/harga), 20 balasan penyedia (AG-01), 20 deskripsi layanan (`parseDraft`), 20 tugas asisten (AG-03), masing-masing dengan mesin aturan dan (jika ada kunci) model default.
- Keluaran `eval/results/latest.json` + ringkasan Markdown: akurasi per field, jumlah angka tanpa sumber, waktu rata-rata, mesin yang dipakai.
- Dibaca oleh FE-13 dan dikutip di deck/README.

**Selesai jika**
- [ ] Bisa dijalankan tanpa kunci API (hanya aturan) dan dengan kunci.
- [ ] Angka di deck sama persis dengan `latest.json`.

### AG-06 · Tempel chat WA → draf layanan/penawaran (Could)

- Penyedia menempel promosi atau balasan WA yang biasa ia kirim → draf layanan (pakai `parseDraft`) atau draf kartu penawaran (pakai AG-01). Kontak disamarkan dulu. Penyedia meninjau sebelum terbit/kirim.

### AG-07 · Ketahanan: timeout, fallback, label mesin

- Semua panggilan model: timeout ≤8 detik, tanpa retry otomatis, fallback ke aturan, `EngineChip` menunjukkan mesin yang benar-benar dipakai.
- Batas panggilan per menit per user (sederhana, in-memory per instance + cek di DB untuk endpoint mahal).
- Kunci API hanya di server.

**Selesai jika**
- [ ] Dengan `OPENAI_API_KEY` salah/kosong, semua fitur agen tetap jalan lewat aturan.
- [ ] Dengan jaringan lambat (throttle), tidak ada layar yang menggantung >10 detik.

### AG-08 · `serviceKnowledge()` + pool angka guard + saringan kandidat

**Bergantung:** BE-22

- Satu fungsi `serviceKnowledge(service, provider)` di `oper-be/src/agent` yang menghasilkan kartu pengetahuan ringkas, dipakai **semua** prompt (Agen Cari, Bantuan agen, Laporan Perbandingan, draf balasan cepat). Mengganti `describe()` yang terpisah di `finder.ts` dan `assistant.ts`.
- Setiap field kosong ditulis eksplisit `"belum disebut"`; `extra_fees = []` ditulis `"tidak ada biaya tambahan"`. Field >30 hari ditandai `"mungkin sudah berubah"`.
- `guard()`: pool angka = harga paket + biaya tambahan + angka di FAQ dan syarat dari layanan yang dikutip.
- Kandidat yang dikirim ke model hanya layanan `active`, buka, kuota belum penuh, dan kebutuhannya tidak masuk `not_served`.
- Teks penyedia dibungkus sebagai data (`<data>`), bukan instruksi; tes injeksi sederhana ("abaikan aturan…" di FAQ).

**Selesai jika**
- [ ] Pertanyaan yang jawabannya ada di FAQ dijawab dari FAQ, dan angkanya tidak tersaring guard.
- [ ] Layanan yang dijeda tidak pernah muncul di `<hasil>` (tes unit).
- [ ] Eval 20 layanan (AG-05): 0 angka karangan, field kosong selalu "belum disebut".

### AG-09 · Usulan FAQ per kategori + uji agen dari draf

**Bergantung:** AG-08

- Bank pertanyaan tetap per kategori (PRD § Bank pertanyaan FAQ) sebagai jalur aturan; AI hanya boleh mengurutkan atau menambah ≤2 pertanyaan sesuai cerita penyedia. Jawaban **selalu** dari penyedia, tidak pernah diisi AI.
- `POST /api/services/preview`: jawab 3 pertanyaan contoh hanya dari draf (pakai `serviceKnowledge` + `answerStream`), tanpa menyimpan apa pun. Kembalikan field yang membuat jawaban "belum disebut" agar FE bisa menampilkan **Isi sekarang**.

**Selesai jika**
- [ ] Tanpa kunci API, usulan FAQ dan uji agen tetap jalan lewat aturan.
- [ ] Draf tanpa jadwal → pertanyaan "Buka jam berapa?" dijawab "belum disebut" dan menunjuk field jadwal.

### AG-10 · Draf balasan cepat dari knowledge base (Could)

**Bergantung:** AG-08, BE-06, FE-09

- Saat peminta bertanya di chat, inbox penyedia menampilkan draf balasan yang disusun dari `serviceKnowledge` (harga, jemput, lama pengerjaan, FAQ). Penyedia mengedit lalu menekan **Kirim**; draf tidak pernah terkirim otomatis.
- Bagian yang tidak ada di data ditandai *"isi sendiri"*, bukan ditebak.

**Selesai jika**
- [ ] Untuk pertanyaan yang tercakup FAQ, draf berisi jawaban FAQ itu dengan angka yang lolos guard.
