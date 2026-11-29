# Flow: Oper

Diagram Mermaid (ter-render di GitHub/VS Code). Nama layar mengacu ke route di [ARCHITECTURE.md](ARCHITECTURE.md).

Inti produk punya dua pintu masuk yang bertemu di chat:
- **Peminta mencari:** temukan → (opsional) tanya AI → bandingkan → chat → sepakat → selesai.
- **Peminta memposting (Papan Butuh, konsep inti ZonaUang):** posting kebutuhan + waktu + fee → penyedia menelusuri papan → "Tawarkan bantuan" → chat & negosiasi → sepakat → selesai.

## 0. Peta layar

```mermaid
flowchart LR
  subgraph Nav["Bottom nav (mobile) / sidebar (desktop)"]
    Home["/ Beranda: jasa di area saya"]
    Search["/search: Cari"]
    Feed["/feed: Sekitar (papan Butuh + linimasa penyedia P1)"]
    Chat["/chat: Percakapan"]
    Me["/me: Saya"]
  end
  Home --> Search
  Search --> AI["Panel Tanya AI (samping / bottom sheet)"]
  Search --> Compare["/compare?ids=…"]
  Compare --> AI
  Search --> Service["/s/[id]: Profil jasa"]
  AI -- "klik kutipan [n]" --> Service
  Service --> Conv["/chat/[id]: Percakapan"]
  Search -- "hasil kosong" --> Need["/need/new: Posting Butuh"]
  Need --> PublicNeed["/b/[slug]: Butuh publik (P1)"]
  Feed --> Service
  Feed -- "Tawarkan bantuan" --> Conv
  Feed --> Need
  Me --> Dash["/me/dashboard: Dasbor penyedia (P1)"]
  Admin["/admin: Moderasi (P1)"]
  Me --> Offer["/me/services/new: Tawarkan jasa"]
  Me --> MyServices["/me/services: Kelola jasa"]
  Me --> Jobs["/me/jobs: Pekerjaan"]
  Me --> Verify["/verify-phone (P1)"]
  Chat --> Conv
```

## 1. Peminta: cari → Tanya AI (opsional) → bandingkan → chat

```mermaid
flowchart TD
  A[Buka Beranda: jasa di area saya] --> B[Ketik: 'laundry antar jemput sekeloa di bawah 8rb/kg']
  B --> C[/api/search: parse kueri → filter/]
  C --> D{Parse AI ok ≤ 3 dtk?}
  D -- ya --> E[Chip: Laundry · Sekeloa+sekitar · ≤ 8.000/kg · antar-jemput]
  D -- tidak --> F[Fallback regex + kamus → chip]
  E --> G[Daftar hasil langsung tampil]
  F --> G
  G --> H{Perlu bantuan?}
  H -- "tidak" --> K
  H -- "tekan 'Tanya AI' / terima saran" --> I[Panel AI: jawaban streaming + kutipan 1 2 3]
  I --> J[Klik kutipan → kartu tersorot / buka profil]
  I --> K
  G -- "hasil kosong" --> N[CTA 'Posting kebutuhanmu' → alur 5]
  K[+ Bandingkan 2–4 kartu] --> L[/compare: tabel + ringkasan AI/]
  L --> M[Pilih satu → Profil jasa → Chat]
  J --> M
  M --> O[Alur 3: chat & kesepakatan]
```

**Aturan tampilan**
- Hasil **tidak pernah menunggu** AI. AI adalah lapisan tambahan.
- Saran "Mau dibantu bandingkan?" hanya muncul bila kueri berbentuk pertanyaan atau hasil > 5 dengan tarif beragam. Saran tidak memanggil AI sampai diklik.
- Chip filter bisa dihapus; menghapus chip memicu pencarian ulang tanpa AI.

## 2. Tanya AI: cara kerja (pola alphaXiv)

```mermaid
sequenceDiagram
  actor U as Pengguna
  participant UI as Panel Tanya AI
  participant API as /api/assistant (stream)
  participant LLM as OpenAI (tool calling)
  participant DB as Supabase

  U->>UI: "Mana yang paling cocok kalau butuh besok pagi dan mau antar jemput?"
  UI->>API: {question, context: {query, filters, result_ids[0..10]}, thread_id?}
  API->>DB: ambil ringkasan jasa result_ids (kolom publik saja)
  API->>LLM: system prompt + konteks jasa bernomor [1..n] + pertanyaan
  loop maks 3 langkah tool
    LLM->>API: tool search_services({category, area, open_at, max_price})
    API->>DB: RPC search_services
    DB-->>API: jasa baru → diberi nomor lanjutan
    API-->>LLM: hasil tool
  end
  LLM-->>API: stream jawaban dengan penanda [n]
  API->>API: validasi: tiap angka Rp/jam di jawaban ada di data jasa [n]? kalau tidak → ganti kalimat
  API-->>UI: stream teks + daftar sumber {n → service_id}
  UI->>U: Jawaban + chip sumber + aksi "Bandingkan [1][3]" / "Chat [1]"
  U->>UI: "Kalau yang buka hari Minggu?"
  UI->>API: lanjut di thread yang sama
```

**Aturan jawaban AI**
1. Hanya memakai data dari konteks dan tool. Data pengguna lain (chat, catatan) tidak pernah masuk konteks.
2. Setiap klaim tentang jasa tertentu wajib berkutipan `[n]`.
3. Field yang tidak ada ditulis "tidak disebut, bisa ditanyakan lewat chat".
4. Jawaban ringkas: maks ±120 kata + daftar rekomendasi singkat.
5. Pertanyaan di luar topik jasa lokal → dijawab singkat bahwa Oper hanya membantu soal jasa di sekitar.
6. AI tidak bisa mengirim chat, memesan, atau mengubah data. Aksi selalu lewat tombol yang ditekan pengguna.

## 3. Chat & kesepakatan

```mermaid
sequenceDiagram
  actor R as Peminta
  participant App as Oper
  participant DB as Supabase (Realtime)
  actor P as Penyedia

  R->>App: Profil jasa → "Chat"
  App->>DB: get_or_create conversation(service_id, requester)
  App-->>R: Percakapan + kartu konteks jasa tersemat
  R->>App: "Kak, bisa angkut lemari Sabtu pagi dari Sekeloa ke Cisitu?"
  opt Rapikan jadi kartu
    R->>App: "Rapikan jadi kartu" (teks milik R, kontak disamarkan)
    App-->>R: Kartu kebutuhan: angkut · Sekeloa→Cisitu · Sabtu 08.00 · budget Tidak disebut
    R->>App: Kirim kartu
  end
  App->>DB: insert messages
  DB-->>P: Realtime + push: "Pesan baru dari Sari"
  P->>App: Balas / kirim Kartu penawaran {Rp120.000, Sabtu 08.30, "termasuk 1 helper"}
  App->>DB: insert messages(type=quote) + quotes(status=sent)
  DB-->>R: Realtime
  alt Terima
    R->>App: Terima penawaran
    App->>DB: quotes.accepted · insert jobs(status=agreed, agreed_at)
    App-->>R: Panduan keamanan singkat
    App-->>P: "Penawaran diterima"
    P->>App: Hari H: "Mulai" → in_progress
    P->>App: "Selesai" → done
    App-->>R: "Selesai sesuai? Akan merekomendasikan?"
    R->>App: feedback → perbarui agregat penyedia
  else Tolak / minta ubah
    R->>App: Tolak + alasan opsional → penyedia bisa kirim penawaran baru
  end
```

**Aturan**
- Satu percakapan per pasangan (peminta, jasa). Percakapan menyimpan semua kartu dan status pekerjaan.
- Hanya akun dengan nomor terverifikasi yang bisa mengirim kartu penawaran.
- Satu penawaran aktif per percakapan; penawaran baru menggantikan yang lama (yang lama jadi `superseded`).
- "Lanjut di WhatsApp" (P1) hanya muncul setelah penawaran diterima dan jika penyedia mengizinkannya.
- Pesan yang mengandung pola "transfer dulu", nomor rekening, atau tautan pembayaran memunculkan peringatan keamanan di sisi penerima (P1).

## 4. Penyedia: tawarkan jasa dibantu AI

```mermaid
sequenceDiagram
  actor P as Penyedia
  participant App as Oper (/me/services/new)
  participant API as /api/services/draft
  participant RD as Redaksi kontak
  participant LLM as OpenAI
  participant FB as Fallback

  P->>App: Pilih kategori "Laundry"
  P->>App: Cerita bebas / tempel promo lama:<br/>"laundry kiloan 7rb/kg, setrika 9rb, antar jemput cisitu sekeloa gratis min 3kg, senin-sabtu 8-20, wa 08xx"
  App->>API: POST {category, text}
  API->>RD: samarkan 08xx → [KONTAK_1]
  API->>LLM: tool draft_service(teks tersamar)
  alt sukses & lolos Zod
    LLM-->>API: draf: judul, paket[{Cuci kering 7.000/kg},{Cuci setrika 9.000/kg}], area[cisitu,sekeloa], jadwal Sen–Sab 08–20, syarat "antar-jemput gratis min 3 kg"
  else gagal/timeout
    API->>FB: regex harga + kamus area/hari
    FB-->>API: draf dasar
  end
  API->>API: cek silang angka ke teks sumber, hitung field kosong → pertanyaan
  API-->>App: draf + pertanyaan ("Ada layanan express?") + kontak terdeteksi
  P->>App: Edit, jawab/lewati pertanyaan, (opsional) simpan kontak privat
  alt nomor belum terverifikasi
    App->>P: Verifikasi nomor (OTP SMS, sekali)
  end
  P->>App: Terbitkan
  App->>App: cocokkan ke postingan Butuh yang masih terbuka → kabari peminta
  App-->>P: "Jasamu sudah tampil di Sekeloa & Cisitu" + tombol "Bagikan link ke grup"
```

## 5. Papan Butuh: posting kebutuhan → penyedia datang

```mermaid
sequenceDiagram
  actor R as Peminta
  participant App as Oper
  participant DB as Supabase
  actor P1 as Penyedia cocok (dikabari)
  actor P2 as Penyedia lain (menelusuri papan)

  R->>App: "+ Posting kebutuhan" (atau dari pencarian kosong)
  R->>App: "butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb"
  App->>App: needCard (AI) / fallback → kartu: Angkut · Sekeloa→Cisitu · Sab 08.00 · fee 100.000 · durasi Tidak disebut
  R->>App: Review & terbitkan
  App->>DB: insert needs (open)
  App->>DB: match_need → ≤ 10 penyedia (kategori + area/tetangga + jadwal)
  DB-->>P1: Notifikasi realtime "Ada yang butuh angkut di Sekeloa"
  P2->>App: Buka tab Sekitar → filter "yang bisa saya kerjakan"
  P2->>App: Lihat kartu Butuh → "Tawarkan bantuan"
  App->>DB: get_or_create_conversation(need_id) + kartu kebutuhan tersemat
  P2->>App: Kirim kartu penawaran {Rp110.000, Sab 08.30}
  P1->>App: "Tawarkan bantuan" → kartu penawaran {Rp100.000, Sab 08.00}
  App-->>R: "2 penyedia menawarkan" → buka masing-masing chat, bandingkan profil & rekam jejak
  R->>App: Terima penawaran P1
  App->>DB: job agreed · needs.status=answered → label "Sudah dapat bantuan"
  App-->>P2: "Peminta sudah memilih penyedia lain"
  Note over R,P1: Lanjut alur 3 (mulai → selesai → konfirmasi, ulasan dua arah P1)
```

**Aturan papan**
- Kartu Butuh publik hanya berisi: nama tampilan, area (bukan alamat), kebutuhan, waktu, durasi, budget, umur postingan, jumlah penawaran. Tidak ada kontak.
- Penyedia hanya bisa "Tawarkan bantuan" bila punya nomor terverifikasi (prototipe: 🧪 dari seed).
- Satu penyedia satu percakapan per Butuh. Peminta yang memilih; penyedia lain diberi tahu dengan sopan.
- Tidak ada balasan publik di bawah postingan. Semua tanya-jawab lewat chat.
- Jasa baru yang terbit nanti dicocokkan balik ke Butuh yang masih terbuka (P1).

## 6. Linimasa penyedia (P1)

```mermaid
sequenceDiagram
  actor P as Admin jastip
  participant App as Oper
  actor F as Pengikut / warga area
  P->>App: Posting "Jastip Jumat Jatinangor→Ganesha, buka 15 slot" (tautkan ke jasa)
  App->>App: simpan posts (area, expires 7 hari)
  App-->>F: Notifikasi ke pengikut (jenis "buka slot")
  F->>App: Buka tab Sekitar → lihat postingan → "Chat"
  App-->>F: Percakapan dengan konteks postingan
```

Tidak ada komentar publik di v1. Semua tanggapan lewat chat, supaya linimasa tetap rapi dan tidak jadi tempat spam.

## 7. Status

**Pekerjaan (job)**
```mermaid
stateDiagram-v2
  [*] --> agreed: penawaran diterima
  agreed --> in_progress: penyedia mulai
  in_progress --> done: selesai
  agreed --> done: selesai langsung
  agreed --> cancelled: salah satu batal (alasan wajib)
  in_progress --> cancelled
  done --> [*]
```
Timestamp: `agreed_at`, `started_at`, `done_at`, `cancelled_at`.

**Penawaran (quote)**
```mermaid
stateDiagram-v2
  [*] --> sent
  sent --> accepted: peminta terima
  sent --> declined: peminta tolak
  sent --> superseded: penyedia kirim penawaran baru
  sent --> expired: 48 jam tanpa respons
  accepted --> [*]
```

**Jasa (service)**
```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> active: terbit
  active --> paused: jeda / libur
  paused --> active
  active --> archived: dihapus pemilik
  active --> hidden: 3 laporan → menunggu tinjauan
  hidden --> active: lolos tinjauan
```

**Butuh (need)**
```mermaid
stateDiagram-v2
  [*] --> open
  open --> answered: ≥ 1 penyedia membuka chat
  answered --> fulfilled: ada pekerjaan selesai dari need ini
  open --> closed: pemilik tutup
  answered --> closed
  open --> expired: waktu lewat / 14 hari
```

## 8. Skenario demo

### 8.1 Video (≤ 2 menit)
Naskah per detik ada di [TODO §E](TODO.md#e-video). Alur: masalah (info jasa tersebar di grup & X) → Beranda jasa sekitar → cari bahasa bebas → Tanya AI dengan kutipan → bandingkan → chat → kartu penawaran → selesai → status fitur jadi vs rencana.

### 8.2 Demo langsung (3 menit, Final Day)
1. **Masalah (20 dtk):** screenshot grup WA dan X yang berisi "ada yang tau laundry/tukang deket sini?" tanpa jawaban jelas; angka hasil hitungan.
2. **Temukan (30 dtk):** HP Sari (area Sekeloa) → Beranda menampilkan laundry, tukang, jastip sekitar → ketik "laundry antar jemput di bawah 8rb/kg" → chip filter → hasil.
3. **Tanya AI (40 dtk):** tekan "Tanya AI" → "mana yang paling cocok kalau butuh besok pagi?" → jawaban streaming dengan [1][2] → klik [2] → kartu tersorot → "Bandingkan [1][2][3]" → tabel + ringkasan.
4. **Chat (50 dtk):** Chat penyedia [2] → "Rapikan jadi kartu" → kartu kebutuhan → di laptop (akun Bu Rina) pesan masuk realtime → kirim kartu penawaran → di HP terima → "Selesai" → konfirmasi "Akan merekomendasikan".
5. **Papan Butuh (30 dtk):** di HP Sari: "+ Posting kebutuhan" → "butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb" → kartu rapi → terbit → di laptop akun Pak Asep, kartu muncul di tab Sekitar + notifikasi → "Tawarkan bantuan" → kartu penawaran masuk di HP Sari.
6. **Penyedia baru (20 dtk):** "Tawarkan jasa" → cerita bebas "servis laptop, ganti thermal paste 75rb, bisa ke kos daerah dago" → draf terisi → terbit → langsung muncul di pencarian.
7. **Ketahanan (10 dtk):** `AGENT_DISABLED=1` → cari tetap jalan dengan chip (fallback), tombol Tanya AI menampilkan "AI sedang tidak tersedia".
