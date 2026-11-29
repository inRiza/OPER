# Flow: Oper

Diagram Mermaid (ter-render di GitHub/VS Code). Nama layar mengacu ke route di [ARCHITECTURE.md](ARCHITECTURE.md).

Ada dua sisi yang selalu berjalan berpasangan:
- **Peminta:** butuh layanan, lalu membuat permintaan, menerima tawaran, dan menyelesaikan.
- **Penyedia:** mengumumkan layanan, menerima permintaan di antrian, mengirim tawaran, dan menyelesaikan.

## 0. Peta layar

```mermaid
flowchart LR
  Landing["/ (landing)"] --> Explore
  subgraph App["Bottom nav"]
    Explore["/explore: Jelajah + Cari"]
    Requests["/requests: Permintaan saya"]
    New["/new: + Oper"]
    Queue["/queue: Antrian (penyedia)"]
    Me["/me: Layanan saya, kontak, akun"]
  end
  Explore --> Detail["/l/[id]: Detail penawaran"]
  Explore -- "hasil kosong" --> NewReq["Jadikan permintaan (sheet)"]
  New --> NewReq
  NewReq --> ReqDetail["/requests/[id]: Status + tawaran"]
  ReqDetail --> PublicReq["/r/[slug]: Permintaan publik"]
  Queue --> QDetail["/queue/[id]: Kirim tawaran / kerjakan / selesai"]
  Queue --> Board["/board: Papan permintaan terbuka"]
  Board --> QDetail
  ReqDetail --> Provider["/p/[id]: Profil penyedia (badge + rekam jejak)"]
  Me --> Recap["/recap: Rekap order"]
  Me --> Verify["/verify-phone: OTP SMS"]
  Me --> Community["/c/[slug]: Ruang komunitas"]
  Community --> Stats["/c/[slug]/stats: Dasbor (koordinator)"]
  Me --> Inbox["/inbox: Notifikasi"]
  WA(["WhatsApp → Share"]) --> ShareTarget["/share-target"] --> New
```

## 1. Penyedia: share pesan WA → layanan aktif

```mermaid
sequenceDiagram
  actor P as Penyedia
  participant WA as WhatsApp
  participant PWA as Oper (/new)
  participant API as /api/ingest
  participant RD as Redaksi kontak
  participant AG as Agent (OpenAI)
  participant FB as Fallback rule-based
  participant DB as Supabase

  P->>WA: Tekan lama "OPEN JASTIP JUMAT Jatinangor→Ganesha slot 15, 08xx"
  WA->>PWA: Share → /share-target?text=... → /new
  alt belum login
    PWA->>P: Login OTP email (teks disimpan di sessionStorage)
  end
  alt nomor belum terverifikasi (wajib untuk menawarkan layanan)
    PWA->>P: Verifikasi nomor HP via OTP SMS (sekali per akun)
  end
  P->>PWA: "Rapikan"
  PWA->>API: POST {text, source:"share"}
  API->>RD: samarkan 08xx / id LINE / @ig → token [KONTAK_1]
  RD-->>API: teks tersamar + kontak terdeteksi
  API->>DB: insert raw_posts
  API->>AG: extract(teks tersamar)
  alt sukses ≤ 10 dtk & lolos Zod
    AG-->>API: intent=offer, drafts[]: jastip, rute Jatinangor→Ganesha, Jumat, kuota 15
  else gagal / timeout
    API->>FB: kamus kategori + area + regex harga/jam
    FB-->>API: drafts[] (mode dasar)
  end
  API-->>PWA: drafts[], questions[], contact_detected
  PWA->>P: Kartu layanan + chip "Tidak disebut" (mis. tarif)
  opt field wajib kosong
    PWA->>P: "Tarif jastipnya berapa per order?" (jawab / lewati)
  end
  opt kontak terdeteksi
    PWA->>P: "Simpan 08xx sebagai kontak privat?" ✓
  end
  P->>PWA: "Aktifkan"
  PWA->>API: POST /api/listings
  API->>DB: insert listings (kind=service, status=active)
  API->>API: matchOpenRequests(listing) (async, §5)
  API-->>PWA: "Layanan aktif. 2 permintaan terbuka cocok, lihat Antrian"
```

**Edge case**
- Pesan bukan penawaran/permintaan/order (curhat, pengumuman) → 0 draft → "Sepertinya bukan layanan. Isi manual?"
- Pesan berisi permintaan → `intent=request` → diarahkan ke alur 2.
- Pesan berisi banyak order → `intent=order_batch` → diarahkan ke alur 4.
- Layanan terlarang (joki, dll.) → draft ditolak dengan alasan.
- Duplikat (teks sama dari user sama < 7 hari) → "Layanan ini sudah ada, perbarui saja?"

## 2. Peminta: buat permintaan → dirutekan

```mermaid
flowchart TD
  A1[Ketik: 'butuh tebengan ke Jatinangor Jumat jam 4, patungan bensin'] --> B
  A2[Paste dari WA] --> B
  A3[Pencarian kosong → 'Jadikan permintaan'] --> B
  B[/api/ingest atau /api/requests] --> C{Agent ok?}
  C -- ya --> D[Draft: kategori=tebengan, rute=*→Jatinangor, waktu=Jumat 16.00, budget=Tidak disebut]
  C -- tidak --> E[Fallback: kamus kategori + area + jam]
  D --> F[Review + koreksi chip]
  E --> F
  F --> G[Terbitkan → requests status=open]
  G --> H[route_request: cari layanan aktif yang cocok]
  H --> I{Ada penyedia cocok?}
  I -- ya --> J[Notifikasi ke ≤10 penyedia · request_routed]
  I -- tidak --> K[Tampilkan 'Belum ada penyedia' + 'Bagikan ke grup WA']
  J --> L[Halaman status: menunggu tawaran]
  K --> L
  L --> M{Tawaran masuk?}
  M -- ya --> N[Bandingkan tawaran + badge & rekam jejak penyedia → Terima satu]
  N --> O[Kontak terbuka dua arah → 'Chat di WhatsApp' prefilled]
  M -- "tidak dalam 2 jam" --> P[Eskalasi: perluas ke area tetangga + ingatkan bagikan]
  P --> M
```

## 3. Penyedia: antrian → tawaran → selesai

```mermaid
sequenceDiagram
  actor R as Peminta
  participant App as Oper
  participant DB as Supabase
  actor P as Penyedia

  R->>App: Terbitkan permintaan tebengan
  App->>DB: insert requests (open) → route_request()
  DB-->>App: kandidat penyedia + skor
  App->>DB: insert request_routes + notifications
  App-->>P: Realtime: "Permintaan baru: tebengan ke Jatinangor, Jumat 16.00"
  P->>App: Buka Antrian → detail
  alt bisa
    P->>App: Kirim tawaran {tarif 25rb, berangkat 16.15, titik jemput Gerbang Ganesha}
    App->>DB: insert offers · requests.status=offered · first_offer_at
    App-->>R: "1 tawaran masuk"
    R->>App: Terima tawaran
    App->>DB: offers.status=accepted · requests.status=accepted · accepted_at
    App-->>P: "Tawaranmu diterima" + tombol WhatsApp
    P->>App: Hari H: "Mulai" → in_progress
    P->>App: "Selesai" → done · done_at
    App-->>R: "Selesai sesuai? Akan merekomendasikan?"
    R->>App: feedback {fulfilled, recommend, catatan privat?}
    App->>DB: insert feedback → perbarui completed_count & % rekomendasi penyedia
  else tidak bisa
    P->>App: Tolak (alasan opsional) → hilang dari antrian saya
  end
```

Selain lewat routing, penyedia bisa membuka **Papan permintaan** (`/board`). Di sana penyedia menyaring permintaan terbuka per kategori dan area, lalu mengirim tawaran dengan cara yang sama.

Aturan:
- Hanya akun dengan nomor terverifikasi yang bisa mengirim tawaran.
- Satu permintaan bisa menerima banyak tawaran. Saat satu diterima, tawaran lain otomatis `declined` dan penyedianya diberi tahu.
- Penyedia hanya melihat permintaan yang dirutekan kepadanya atau yang publik di kategorinya. Kontak peminta baru terbuka setelah tawaran diterima.
- Kuota layanan berkurang saat tawaran diterima. Saat kuota habis, layanan berhenti menerima routing.

## 4. Penyedia: rekap order dari chat

```mermaid
flowchart TD
  A[Admin jastip paste 40 chat order dari grup] --> B[Redaksi nomor HP]
  B --> C[Agent extract intent=order_batch]
  C --> D[order_lines: panggilan, item, qty, harga, titik ambil, kutipan sumber]
  D --> E{Revisi / batal / ambigu?}
  E -- "'ganti jadi 2'" --> F[Perbarui baris sebelumnya, tandai 'direvisi']
  E -- "'gajadi deh'" --> G[Tandai batal, tidak dihitung]
  E -- "'sama kayak kemarin'" --> H[Masuk 'Perlu konfirmasi', tidak ditebak]
  E -- normal --> I[Baris aktif]
  F & G & H & I --> J[Tabel rekap + total per item + total keseluruhan]
  J --> K[Edit manual bila perlu]
  K --> L[Ekspor CSV / 'Salin sebagai teks' untuk grup]
```

Rekap bersifat **privat** milik penyedia dan tidak muncul di Jelajah.

## 4b. Komunitas: ruang lingkungan → rekap ke grup WA

```mermaid
sequenceDiagram
  actor K as Koordinator (pengelola kos / pengurus RW)
  participant App as Oper
  actor A as Anggota (penghuni/warga)
  actor P as Penyedia yang dikenal
  participant G as Grup WA lingkungan

  K->>App: Buat ruang "Kos Sekeloa Raya" (jenis kos, area Sekeloa)
  App-->>K: Link undangan
  K->>G: Bagikan link undangan
  A->>App: Gabung lewat link
  K->>App: Akui penyedia yang ia kenal (laundry, angkut)
  App->>App: Badge "Dikenal Kos Sekeloa Raya" + bonus routing di komunitas ini
  A->>App: Buat permintaan di komunitas
  App->>P: Dirutekan (penyedia dikenal diprioritaskan)
  Note over K,G: Setiap pagi
  K->>App: "Salin rekap permintaan hari ini"
  App-->>K: Teks rapi: kebutuhan · area · waktu · link (tanpa nama/kontak)
  K->>G: Tempel ke grup
  K->>App: Buka dasbor: % tanpa tawaran, median waktu respons, kategori kurang penyedia
```

Rekap untuk grup membawa permintaan **kembali ke WhatsApp**. Orang yang belum memakai Oper tetap melihat dan bisa menanggapi lewat link.

## 5. Algoritma routing & matching (ringkas)

```mermaid
flowchart LR
  R[Permintaan baru] --> C1[Kandidat SQL: layanan active, penyedia nomor terverifikasi, kind sama, kategori sama, area/rute beririsan, jadwal mencakup waktu dibutuhkan, kuota tersisa > 0, bukan milik peminta]
  C1 --> C2[Skor: rute 0.4 + jadwal 0.3 + teks 0.2 + keaktifan 0.1 + bonus dikenal komunitas peminta 0.15]
  C2 --> C3{skor ≥ 0.35?}
  C3 -- ya --> C4[Ambil ≤10 teratas → request_routes + notifikasi]
  C3 -- tidak --> X[tidak dirutekan]
```

- **Arah sebaliknya:** layanan/barang baru → dicocokkan ke permintaan `open` (fungsi yang sama, dibalik).
- **Eskalasi (P1):** cron 15 menit. Permintaan `open` > 2 jam tanpa tawaran → ulangi dengan area tetangga (peta adjacency di `lib/domain/locations`) dan ingatkan peminta untuk membagikan link ke grup WA.
- **Kedaluwarsa:** permintaan berjadwal → `expired` saat `needed_at` lewat. Permintaan barang → 120 hari. Layanan → 60 hari tanpa konfirmasi "masih buka?".
- Verifikasi LLM (opsional) untuk kandidat di zona abu-abu, maks 10, satu call batch.
- Routing **tidak pernah** memakai status pengguna (mahasiswa atau bukan). Faktornya hanya kecocokan layanan, keaktifan, dan pengakuan komunitas.

## 6. Status

**Permintaan**
```mermaid
stateDiagram-v2
  [*] --> open: terbit
  open --> offered: tawaran pertama
  offered --> accepted: peminta terima
  accepted --> in_progress: penyedia mulai
  in_progress --> done: selesai
  accepted --> done: selesai langsung
  open --> cancelled: peminta batal
  offered --> cancelled
  open --> expired: waktu lewat / 120 hari
  offered --> expired
  expired --> open: perpanjang
  done --> [*]
```
Setiap transisi mengisi timestamp: `created_at`, `first_offer_at`, `accepted_at`, `started_at`, `done_at`, `closed_at`.

**Tawaran**
```mermaid
stateDiagram-v2
  [*] --> sent
  sent --> accepted: peminta terima
  sent --> declined: peminta pilih tawaran lain / tolak
  sent --> withdrawn: penyedia tarik
  accepted --> [*]
```

**Penawaran (layanan/barang)**
```mermaid
stateDiagram-v2
  [*] --> draft: intake
  draft --> active: aktifkan
  active --> paused: jeda / kuota habis
  paused --> active: buka lagi
  active --> closed: tutup / barang terjual
  active --> expired: 60 hari tanpa konfirmasi
  expired --> active: "masih buka"
  closed --> [*]
```

## 7. Oper barang: permintaan lintas waktu

```mermaid
sequenceDiagram
  actor B as Peminta barang
  participant App as Oper
  actor S as Penghuni kos yang pindah (bulan depan)

  B->>App: Cari "rak buku kos Sekeloa" → 0 hasil
  App->>B: "Jadikan permintaan" (filter terisi, berlaku 120 hari)
  B->>App: Terbitkan → link /r/slug untuk grup WA
  Note over S,App: ... 5 minggu kemudian ...
  S->>App: Share "rak 3 susun, Sekeloa, 75rb"
  App->>App: listing active → match ke permintaan open
  App-->>B: "Ada rak buku di Sekeloa 75rb"
  B->>App: Minta kontak → selesai → tandai done
```

## 8. Skenario demo

### 8.1 Video (≤ 2 menit)
Naskah per detik ada di [TODO §E](TODO.md#e-video). Alur yang ditunjukkan: masalah (chat ramai + angka lapangan) → permintaan dibuat di HP → muncul di Antrian penyedia di laptop → tawaran → diterima → WhatsApp terbuka → selesai → status fitur jadi vs rencana.

### 8.2 Demo langsung (3 menit, Final Day)
1. **Masalah (20 dtk):** grup WA kos penuh, permintaan laundry dan angkut tenggelam di antara pesan lain; angka hasil hitungan chat.
2. **Penyedia (30 dtk):** di HP Android, share "Laundry kiloan 7rb/kg, antar-jemput Cisitu & Sekeloa…" → Oper → layanan aktif dengan area, jadwal, dan tarif; nomor HP disembunyikan.
3. **Peminta → antrian (60 dtk):** di HP kedua, tulis "butuh angkut lemari dari Sekeloa ke Cisitu Sabtu pagi" → terbit → **dalam hitungan detik muncul di Antrian penyedia** di laptop → kirim tawaran → peminta melihat badge & rekam jejak → terima → tombol WhatsApp prefilled → selesai → konfirmasi.
4. **Komunitas (30 dtk):** pengelola kos membuka ruang komunitas → salin rekap permintaan hari ini → tempel ke grup WA.
5. **Rekap (30 dtk):** paste 30 chat order jastip → tabel rekap + total + 2 order "Perlu konfirmasi".
6. **Ketahanan (10 dtk):** matikan agent (`AGENT_DISABLED=1`) → paste lagi → tetap terstruktur lewat mode dasar.
