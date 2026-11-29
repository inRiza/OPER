# Flow — Oper

Diagram Mermaid (ter-render di GitHub/VS Code). Nama layar mengacu ke route di [ARCHITECTURE.md](ARCHITECTURE.md).

## 0. Peta layar

```mermaid
flowchart LR
  Landing["/ (landing)"] --> Explore
  subgraph App["Bottom nav"]
    Explore["/explore — Jelajah + Cari"]
    New["/new — + Oper"]
    Wanted["/wanted — Dicari saya"]
    Me["/me — Kartu saya, kontak, akun"]
  end
  Explore --> Detail["/l/[id] — Detail kartu"]
  Explore --> Compare["/compare — Bandingkan"]
  Explore -- "hasil kosong" --> NewWanted["Buat Dicari (sheet)"]
  NewWanted --> PublicWanted["/w/[slug] — Dicari publik"]
  Detail --> Contact["Minta kontak → WhatsApp"]
  Me --> Inbox["/inbox — Notifikasi & permintaan"]
  WA(["WhatsApp → Share"]) --> ShareTarget["/share-target"] --> New
```

## 1. Seller: share pesan WA → kartu terbit

```mermaid
sequenceDiagram
  actor S as Seller
  participant WA as WhatsApp
  participant PWA as Oper PWA (/new)
  participant API as /api/ingest
  participant AG as Agent (OpenAI)
  participant FB as Fallback rule-based
  participant DB as Supabase

  S->>WA: Tekan lama pesan → Share → Oper
  WA->>PWA: GET /share-target?text=...
  PWA->>PWA: redirect /new (teks terisi)
  alt belum login / bukan email kampus
    PWA->>S: Login OTP email kampus (teks disimpan di sessionStorage)
  end
  S->>PWA: Tekan "Rapikan"
  PWA->>API: POST {text, source:"share"}
  API->>DB: insert raw_posts (status=parsing)
  API->>AG: tool call extract_listings(text)
  alt sukses ≤ 10 dtk & lolos validasi Zod
    AG-->>API: drafts[] + contact_detected
  else gagal / timeout
    API->>FB: splitLines + parsePrice + parseCondition + matchLocation
    FB-->>API: drafts[] (mode dasar)
  end
  API->>API: scrub kontak dari teks publik, hitung missing fields
  API-->>PWA: drafts[], questions[], contact_detected
  PWA->>S: Kartu muncul berurutan (animasi) + chip "Tidak disebut"
  opt ada field wajib kosong
    PWA->>S: Chip pertanyaan ("Harga kasur berapa?") — jawab / lewati
  end
  opt kontak terdeteksi & belum tersimpan
    PWA->>S: "Simpan 08xx sebagai kontak privat?" ✓
  end
  S->>PWA: Edit/hapus kartu → "Terbitkan semua"
  PWA->>API: POST /api/listings/publish
  API->>DB: insert listings (status=active)
  API->>API: matchWanted(listing) (async, lihat §4)
  API-->>PWA: OK → layar sukses "5 kartu terbit" + tombol "Bagikan link ke grup"
```

**Edge case**
- Pesan bukan tawaran (mis. curhat/pengumuman) → agent mengembalikan 0 kartu → "Sepertinya ini bukan tawaran. Isi manual?"
- Pesan berisi permintaan ("Dicari kasur…") → agent mengklasifikasi `intent=wanted` → tawarkan buat kartu Dicari.
- Barang terlarang (joki, dll.) → kartu ditolak dengan alasan.
- Duplikat (teks sama dari user sama < 7 hari) → "Kartu ini sudah ada, perbarui saja?"

## 2. Buyer: cari → bandingkan → minta kontak

```mermaid
flowchart TD
  A[Ketik: 'kalkulator scientific di bawah 150rb deket kampus'] --> B[/api/search]
  B --> C{Agent parse ok?}
  C -- ya --> D[filters: q='kalkulator scientific', category=kalkulator, max_price=150000, near=Ganesha]
  C -- tidak --> E[Regex parser: harga & keyword]
  D --> F[RPC search_listings: FTS + trigram + filter]
  E --> F
  F --> G{Hasil ≥ 1?}
  G -- ya --> H[Grid kartu + chip filter bisa dihapus]
  H --> I[+ Bandingkan pada 2–4 kartu]
  I --> J[/compare: tabel berdampingan, nilai terbaik di-highlight/]
  J --> K[Pilih kartu → Detail]
  K --> L{Login email kampus?}
  L -- belum --> M[Login OTP] --> N
  L -- sudah --> N[Minta kontak]
  N --> O{Seller auto-approve?}
  O -- ya --> P[Tombol 'Chat di WhatsApp' wa.me + pesan prefilled]
  O -- tidak --> Q[Status 'Menunggu' → notifikasi ke seller → setujui] --> P
  G -- tidak / kurang --> W[Banner: 'Belum ada. Jadikan kartu Dicari?']
  W --> X[Flow 3]
```

## 3. Kartu Dicari: dari pencarian kosong → match semester depan

```mermaid
sequenceDiagram
  actor B as Buyer
  participant App as Oper
  participant DB as Supabase
  actor P as Penyedia lain
  actor S2 as Seller (bulan depan)

  B->>App: Cari "rak buku kos Sekeloa" → 0 hasil
  App->>B: Sheet "Jadikan Dicari" (filter terisi otomatis, berlaku 120 hari)
  B->>App: Simpan
  App->>DB: insert wanted (status=open)
  App->>DB: cari listing aktif yang mirip (skor < ambang) → tampilkan "mungkin cocok"
  App->>P: notifikasi ke penyedia di kategori sama (P1)
  App->>B: Link /w/slug + "Salin untuk grup WA"
  B->>B: Paste ke grup angkatan (loop akuisisi)
  Note over S2,App: ... 5 minggu kemudian ...
  S2->>App: Share pesan "rak 3 susun, Sekeloa, 75rb"
  App->>DB: publish listing → matchWanted()
  DB-->>App: wanted cocok (skor ≥ ambang)
  App->>DB: insert matches + notifications
  App-->>B: Push/in-app: "Ada rak buku di Sekeloa 75rb 🎉"
  alt B tidak aktif > 7 hari
    App-->>B: Email digest
  end
  B->>App: Buka → Minta kontak → selesai → tandai Dicari "Terpenuhi"
```

## 4. Algoritma matching (ringkas)

```mermaid
flowchart LR
  L[Listing baru] --> C1[Kandidat SQL: wanted open, kind sama, kategori sama/null, harga ≤ max*1.1, lokasi kompatibel, belum kedaluwarsa]
  C1 --> C2[Skor teks: ts_rank + similarity trigram judul vs query_text]
  C2 --> C3{skor ≥ 0.35?}
  C3 -- ya, ≤ 10 kandidat --> C4[LLM verifikasi batch ya/tidak + alasan singkat · opsional]
  C3 -- tidak --> X[abaikan]
  C4 --> N[insert matches unique wanted_id,listing_id → notifikasi]
```

Dicari baru dijalankan terbalik (sama persis dengan search). Cron harian menjalankan ulang untuk listing yang diubah, dan meng-expire listing > 60 hari tanpa konfirmasi serta Dicari > 120 hari.

## 5. Status

```mermaid
stateDiagram-v2
  [*] --> draft: ingest
  draft --> active: terbitkan
  active --> reserved: seller tandai dipesan
  reserved --> active: batal
  active --> closed: terjual/selesai
  reserved --> closed
  active --> expired: 60 hari tanpa konfirmasi
  expired --> active: "masih ada"
  closed --> [*]
```

```mermaid
stateDiagram-v2
  [*] --> open
  open --> matched: ada match (tetap bisa terima match lain)
  matched --> open: buyer tolak semua match
  open --> closed: buyer tandai terpenuhi/batal
  matched --> closed
  open --> expired: 120 hari
  expired --> open: perpanjang
```

## 6. Skenario demo 3 menit (v1)

1. **Masalah (20 dtk)** — layar grup WA penuh pesan acak; "cari kalkulator di sini?".
2. **Seller (60 dtk)** — di HP Android: tekan lama pesan "OPER BARANG PINDAHAN KOS CISITU" (5 barang + nomor HP) → Share → Oper → "Rapikan" → 5 kartu muncul berurutan; tunjukkan kondisi dipetakan, cacat disebut, "Tidak disebut" untuk ketersediaan, nomor HP disembunyikan → Terbitkan.
3. **Buyer (60 dtk)** — di laptop: ketik "kalkulator scientific di bawah 150rb deket kampus" → chip filter → bandingkan 3 → highlight termurah/kondisi terbaik → Minta kontak → tombol WhatsApp.
4. **Dicari (40 dtk)** — cari "rak buku Sekeloa" → kosong → Jadikan Dicari → tunjukkan link untuk grup. Lalu dari HP seller share pesan "rak 3 susun Sekeloa 75rb" → notifikasi realtime muncul di laptop buyer. **Momen penutup.**
5. **Ketahanan (opsional)** — matikan agent (`AGENT_DISABLED`) → paste lagi → tetap terstruktur lewat mode dasar.
