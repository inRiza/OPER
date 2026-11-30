# Flow: Oper

Diagram Mermaid (ter-render di GitHub/VS Code). Nama layar mengacu ke route di [ARCHITECTURE.md](ARCHITECTURE.md).

Inti produk punya dua pintu masuk yang bertemu di chat:
- **Peminta mencari lewat Agen Cari:** tulis kebutuhan → agen memindai sekitar & menandai yang terdekat di peta → (opsional) agen menanyakan ke beberapa penyedia → agen merangkum jawaban & **menunggu konfirmasi** → sepakat → selesai.
- **Peminta memposting (Papan Butuh, konsep inti ZonaUang):** posting kebutuhan + waktu + fee → penyedia menelusuri papan → "Tawarkan bantuan" → chat & negosiasi → sepakat → selesai.

## 0. Peta layar

```mermaid
flowchart LR
  subgraph Nav["Bottom nav (mobile) / sidebar (desktop)"]
    Home["/ Beranda: jasa di area saya"]
    Search["/search: Agen Cari (chat + peta)"]
    Feed["/feed: Sekitar (papan Butuh + linimasa penyedia P1)"]
    Chat["/chat: Percakapan"]
    Me["/me: Saya"]
  end
  Home -- "search bar / kategori" --> Search
  Search -- "Tanyakan ke penyedia" --> Conv
  Service --> AI["Panel Tanya AI / Bantuan agen (bottom sheet)"]
  Service -- "Pesan sekarang" --> Order["/order/[id]: Pesanan (status & peta dari sistem)"]
  Search -- "Pesan sekarang / konfirmasi penawaran" --> Order
  Order --> AI
  Order --> Conv
  Search -- "pin / kartu [n]" --> Service["/s/[id]: Profil jasa"]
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

## 1. Peminta: Agen Cari → peta terdekat → rekomendasi

Search bar di Beranda tidak lagi menampilkan daftar hasil. Isinya dikirim ke **Agen Cari** (`/search`), yaitu chat dengan agen yang mencari, mengurutkan dari yang terdekat, dan menunjukkannya di peta. Placeholder search bar berganti otomatis tiap 2 detik dengan contoh kebutuhan ("laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", …).

```mermaid
flowchart TD
  A[Beranda: Butuh bantuan di sekitar &quot;Sekeloa&quot;?] --> B[Ketik di search bar: 'laundry antar jemput 3 kg']
  A2[Ketuk ikon kategori] --> C
  B --> C[/search: Agen Cari, pesan pertama terkirim otomatis/]
  C --> S0[Langkah 1 · Memahami kebutuhan<br/>/api/search: parse AI ≤ 3 dtk, gagal → parser aturan]
  S0 --> S1[Langkah 2 · Memindai sekitar Sekeloa<br/>peta muncul, animasi radar di lokasi pengguna]
  S1 --> S2[Langkah 3 · Menemukan N bantuan terdekat<br/>pin bernomor jatuh satu per satu, peta menyesuaikan]
  S2 --> S3[Langkah 4 · Menghubungkan jalur<br/>rute jalan ke 3 pin terdekat tergambar bergantian]
  S3 --> S4[Langkah 5 · Menyusun rekomendasi<br/>/api/agent: jawaban streaming, kutipan n = nomor pin]
  S4 --> D{Langkah berikutnya}
  D -- "Tanyakan ke penyedia" --> Q[Alur 1A]
  D -- "Chat / Pesan sekarang di kartu hasil" --> O[Alur 1B]
  D -- "ketuk pin / kartu n" --> P[Profil jasa → Chat → alur 3]
  D -- "pesan lanjutan: 'yang buka sekarang aja'" --> S0
  S2 -- "0 hasil" --> N[CTA 'Posting kebutuhan' → alur 5]
```

**Aturan tampilan**
- Tata letak seperti aplikasi ojek online: **peta memenuhi layar**, chat agen berada di **bottom sheet** di atasnya. Pegangan sheet bisa ditarik naik-turun (titik tempel 28% / 50% / 86% tinggi layar; peta selalu terlihat minimal 14%). Ketuk pegangan = ganti tinggi; panah atas/bawah di keyboard juga bisa.
- Peta selalu menyesuaikan diri ke area yang **tidak tertutup sheet**: pin, lokasi pengguna, dan jalur digeser ke bagian atas yang terlihat setiap kali sheet berhenti ditarik.
- Sebelum mencari, peta menampilkan lokasi pengguna saja. Saat mencari, sheet turun otomatis supaya radar & pin terlihat, lalu naik lagi saat agen menulis jawaban.
- Nomor pin = nomor kutipan `[n]` di jawaban = nomor kartu hasil. Menyorot salah satunya menyorot yang lain, termasuk jalurnya.
- Pesan lanjutan tanpa kategori/area baru **menyaring** pencarian sebelumnya (mis. menambah "buka sekarang" atau batas tarif), bukan mulai dari nol.
- Jeda animasi (± 4–5 dtk total) sengaja dibuat supaya proses terbaca; pencariannya sendiri instan. Durasi diatur di konstanta `T` di `search/page.tsx`.

**Lokasi & jarak (prototipe)**
- Lokasi pengguna: GPS bila diizinkan ("Pakai GPS"), selain itu titik tengah area yang dipilih.
- Lokasi penyedia: **titik perkiraan** di sekitar area utamanya (`serviceLocation` di `oper-be/domain.ts`), karena alamat penyedia belum dikumpulkan. Ditandai 🧪 di Status fitur.
- Jarak = garis lurus, selalu ditulis "sekitar …". Jalur di peta memakai rute jalan dari server demo OSRM; gagal/timeout 5 dtk → garis lurus putus-putus.

**Prompt Agen Cari** (`FINDER_SYSTEM` di `oper-agent/src/finder.ts`)
1. Hanya memakai data di `<hasil>` yang sudah diurutkan dari yang terdekat; setiap klaim wajib `[n]` sesuai nomor pin.
2. Tidak mengarang tarif, jadwal, alamat, jarak, atau slot. Field kosong → "tidak disebut, bisa ditanyakan lewat chat".
3. Struktur: 1 kalimat pemahaman kebutuhan → 2–3 rekomendasi (jarak, tarif mulai, buka/tidak, antar-jemput) → tawaran "Mau aku tanyakan dulu ke penyedia [1][2][3]?".
4. Agen **tidak mengirim pesan sendiri**; pengiriman selalu lewat tombol yang ditekan pengguna (alur 1A).
5. Kebutuhan terlalu umum → satu pertanyaan klarifikasi. Permintaan terlarang (joki, obat keras, jual akun) → ditolak.
6. AI mati / gagal → `finderRuleAnswer` dengan struktur yang sama (label `ATURAN`).

## 1A. Agen menanyakan ke penyedia → rangkum → menunggu konfirmasi

```mermaid
sequenceDiagram
  actor R as Peminta
  participant A as Agen Cari (/search)
  participant App as Oper (chat)
  actor P1 as Penyedia [1]
  actor P2 as Penyedia [2]
  actor P3 as Penyedia [3]

  A-->>R: Kartu "Mau aku tanyakan dulu ke penyedia?"<br/>pertanyaan usulan (bisa diedit) + centang maks 3 penyedia
  R->>A: Edit pertanyaan → "Tanyakan ke 3 penyedia"
  A->>App: agentAsk: buka/lanjutkan chat per penyedia<br/>pesan sistem "Ditanyakan oleh Agen Cari" + pertanyaan peminta
  App-->>P1: Pesan baru
  App-->>P2: Pesan baru
  App-->>P3: Pesan baru
  A-->>R: Status per penyedia: menunggu… (0/3)
  P1->>App: Balasan + Kartu penawaran (Rp24.000 · 3 kg · Hari ini 17.00)
  App-->>A: status 1/3
  P2->>App: Balasan + Kartu penawaran (Besok 09.00, jemput +Rp5.000)
  P3->>App: Balasan + Kartu penawaran
  App-->>A: status 3/3
  A-->>R: Rangkuman berkutipan + saran ("[1] satu-satunya yang bisa hari ini")<br/>status: Menunggu konfirmasimu
  R->>A: "Ambil [1]"
  A-->>R: Konfirmasi: ambil Nia Laundry, Rp24.000 · 3 kg · Hari ini 17.00?
  alt Ya, ambil
    R->>A: Ya, ambil
    A->>App: agentChoose: quote [1] accepted → job agreed
    App-->>P1: "Penawaran diterima. Pekerjaan tercatat: Disepakati."
    App-->>P2: Pesan sopan "kali ini saya pilih penyedia lain" · quote declined
    App-->>P3: Pesan sopan "kali ini saya pilih penyedia lain" · quote declined
    A-->>R: Tercatat: Disepakati · "Lanjutkan di chat" → alur 3 (Dikerjakan → Selesai → Konfirmasi)
  else Batal
    R->>A: Batal → kembali ke pilihan, belum ada yang diterima
  end
```

**Aturan**
- Agen hanya **mengusulkan**. Pertanyaan baru terkirim setelah peminta menekan "Tanyakan", dan penawaran baru diterima setelah peminta menekan "Ya, ambil". Tidak ada keputusan otomatis.
- Maksimal 3 penyedia per putaran, supaya penyedia tidak dibanjiri pertanyaan yang sama.
- Pertanyaan usulan disusun dari kebutuhan: "kapan paling cepat", "kira-kira totalnya berapa", plus "bisa dijemput ke {area}" bila relevan.
- Percakapan yang dibuat agen adalah chat biasa: muncul di tab **Chat**, bisa dibuka dari tiap baris ("Buka chat"), dan diberi label sistem "Ditanyakan oleh Agen Cari".
- Rangkuman agen hanya memakai kartu penawaran yang benar-benar masuk. Saran: yang bisa paling cepat (hari ini), lalu total paling hemat.
- Setelah memilih, penawaran penyedia lain otomatis `declined` dan mereka menerima pesan penutup yang sopan.
- **Prototipe:** balasan penyedia disimulasikan dari data jasanya (`oper-fe/src/lib/sim.ts`): urutan 1 cepat & bisa hari ini, urutan 2 hari ini lebih malam (atau besok bila sedang tutup), urutan 3 hari ini penuh → besok. Tarif = paket termurah × jumlah (default 3 kg untuk satuan kg) + Rp5.000 bila jemput tidak disebut. Ditandai 🧪.
- **Versi nyata (P1):** pesan dikirim lewat Realtime/push ke penyedia; agen menunggu maks. 30 menit, lalu merangkum yang sudah membalas dan menandai sisanya "belum membalas".

**Setelah konfirmasi: pelacakan di peta**
- Bila penyedia **datang ke pengguna** (jasa antar-jemput, jastip, angkut, tebengan), peta beralih ke mode lacak: jalur jalan dari penyedia ke pengguna tergambar, penanda penyedia bergerak di jalur itu, dan label di peta menunjukkan sisa waktu.
- Agen mengabarkan di chat: berangkat (dengan perkiraan tiba & jarak jalan) → setengah jalan → hampir sampai → sudah sampai, lalu tombol "Lanjutkan di chat".
- Bila penyedia **tidak** antar-jemput, agen memberi tahu bahwa kebutuhan dibawa ke lokasi penyedia beserta jaraknya.
- **Prototipe:** posisi penyedia disimulasikan sepanjang rute OSRM dan perjalanan dipercepat (20–45 dtk); perkiraan tiba dihitung dengan kecepatan 18 km/jam. Versi nyata memakai lokasi langsung dari HP penyedia (P1, dengan izin).

## 1B. Pesan sekarang → pesanan dipantau sistem

Fitur Bandingkan dihapus. Setiap kartu jasa (Beranda, hasil Agen Cari, profil jasa) kini punya tiga aksi: **Simpan** (preferensi), **Chat**, dan **Pesan sekarang**.

```mermaid
flowchart TD
  A[Kartu jasa / profil → Pesan sekarang] --> W[/order/id: halaman menunggu konfirmasi penjual/]
  W -- "penjual menerima (demo: ±3,5 dtk)" --> K{Penjual datang ke pengguna?}
  K -- "ya: antar-jemput, jastip, angkut, tebengan" --> T[Peta full width: penjual bergerak di rute jalan, sisa waktu, timeline]
  K -- tidak --> V[Peta: rute pengguna ke lokasi penjual, alamat lengkap lewat chat]
  T --> S[Sampai → Tandai selesai]
  V --> S
  W & T & V --> C[Chat penjual]
  W & T & V --> H[Bantuan agen: tanya-jawab berkutipan dari data jasa yang dipesan]
  AG[Agen Cari: konfirmasi penawaran] --> T2[Pesanan dibuat langsung berstatus diterima] --> K
```

**Aturan**
- Status pesanan **dihitung dari waktu** (dipesan, diterima, berangkat, sampai), jadi tetap benar setelah halaman dimuat ulang. Ini dijalankan sistem, bukan agen.
- Agen hanya muncul sebagai **Bantuan agen** di halaman pesanan: menjawab soal paket, tarif, dan syarat dari data jasa itu, dengan kutipan.
- Pesanan juga membuka/meneruskan chat dengan penjual (pesan sistem "Pesanan dibuat…", lalu "Penjual menerima pesanan").
- Daftar pesanan ada di **Saya → Pesanan**.
- **Prototipe:** penjual menerima otomatis ±3,5 dtk, berangkat 1,5 dtk kemudian, perjalanan dipercepat menjadi 40 dtk; perkiraan tiba dihitung dengan 18 km/jam. Ditandai 🧪.

**Simpan sebagai preferensi**
- Ikon simpan di kartu jasa menyimpan jasa ke **Saya → Preferensi** (di perangkat).
- Agen Cari mengutamakan jasa yang disimpan (seolah ±600 m lebih dekat; penjual yang sama ±300 m), menandainya "preferensimu", dan prompt agen diberi tahu `disimpan_pengguna=true` supaya menyebutnya lebih dulu bila relevan.

## 2. Tanya AI: cara kerja (pola alphaXiv)

> Panel Tanya AI kini dipakai di **Profil jasa** dan sebagai **Bantuan agen** di halaman pesanan. Pencarian utama memakai Agen Cari (alur 1).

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
  UI->>U: Jawaban + chip sumber + aksi "Lihat [1]"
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
Naskah per detik ada di [TODO §E](TODO.md#e-video). Alur: masalah (info jasa tersebar di grup & X) → Beranda jasa sekitar → tulis kebutuhan → Agen Cari memindai & menandai yang terdekat di peta → agen menanyakan ke 3 penyedia → rangkuman + konfirmasi → Disepakati → selesai → status fitur jadi vs rencana.

### 8.2 Demo langsung (3 menit, Final Day)
1. **Masalah (20 dtk):** screenshot grup WA dan X yang berisi "ada yang tau laundry/tukang deket sini?" tanpa jawaban jelas; angka hasil hitungan.
2. **Temukan (40 dtk):** HP Sari (area Sekeloa) → Beranda, placeholder berganti contoh kebutuhan → ketik "laundry antar jemput 3 kg" → Agen Cari: langkah demi langkah, radar memindai Sekeloa, 3 pin jatuh, jalur jalan tergambar → rekomendasi dengan [1][2][3] → ketuk [1] → pin & kartu tersorot.
3. **Agen bertanya untukmu (40 dtk):** "Mau aku tanyakan dulu ke penyedia?" → biarkan 3 penyedia tercentang → "Tanyakan ke 3 penyedia" → status menunggu → balasan masuk satu per satu dengan kartu penawaran (di laptop akun penyedia, pesan muncul di tab Chat) → rangkuman + saran "[1] satu-satunya yang bisa hari ini".
4. **Konfirmasi & selesai (40 dtk):** "Ambil [1]" → konfirmasi "Ya, ambil" → Tercatat: Disepakati, penyedia lain diberi tahu → "Lanjutkan di chat" → Dikerjakan → Selesai → konfirmasi "Akan merekomendasikan".
5. **Papan Butuh (30 dtk):** di HP Sari: "+ Posting kebutuhan" → "butuh angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb" → kartu rapi → terbit → di laptop akun Pak Asep, kartu muncul di tab Sekitar + notifikasi → "Tawarkan bantuan" → kartu penawaran masuk di HP Sari.
6. **Penyedia baru (20 dtk):** "Tawarkan jasa" → cerita bebas "servis laptop, ganti thermal paste 75rb, bisa ke kos daerah dago" → draf terisi → terbit → langsung muncul di pencarian.
7. **Ketahanan (10 dtk):** `AGENT_DISABLED=1` → cari tetap jalan dengan chip (fallback), tombol Tanya AI menampilkan "AI sedang tidak tersedia".
