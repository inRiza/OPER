# Roadmap & pembagian kerja — Oper

Hari ini 29 Nov. Target abstrak: **sharing, structuring, search siap 30 Nov**; **wanted alerts, service requests, usability test 16 Des**. Rencana di bawah memotong scope supaya target pertama realistis, lalu menambah lapis demi lapis tanpa bongkar ulang.

## Milestone

### M0 — Fondasi (29 Nov, ±4 jam)
- [ ] `create-next-app` (TS, Tailwind, App Router), shadcn init, pnpm, ESLint/Prettier
- [ ] Proyek Supabase (region Singapore), jalankan `0001_init.sql` + `0002_rpc.sql`, generate types
- [ ] Auth OTP email + trigger `is_campus_verified`; SMTP Resend
- [ ] Deploy Vercel + env; domain `oper.vercel.app` (atau sejenis)
- [ ] `lib/domain/*` (kategori, lokasi, kondisi) — dipakai semua orang, kerjakan duluan

### M1 — Demo v1 (30 Nov) · P0
- [ ] **Ingest**: `/new` paste → `/api/ingest` → agent + fallback → review drafts → publish
- [ ] **Share target**: manifest + `/share-target` + install PWA, uji di Android
- [ ] **Search**: search bar → parse agent/fallback → RPC → grid + filter chips
- [ ] **Compare**: tray + tabel + highlight
- [ ] **Detail + minta kontak** (auto-approve) → tombol wa.me
- [ ] **Dicari happy path**: hasil kosong → buat Dicari → publish listing cocok → notifikasi realtime
- [ ] **Seed** 60 listing + 5 Dicari yang realistis (dibuat via `seed-from-fixtures`)
- [ ] Golden set 20 pesan + `pnpm eval` sekali jalan
- [ ] Gladi demo sesuai [FLOWS §6](FLOWS.md#6-skenario-demo-3-menit-v1) ×3, rekam video cadangan

### M2 — Rilis uji (1–10 Des) · P1
- [ ] Pertanyaan field wajib (chip) + upload foto
- [ ] Dicari lengkap: halaman publik `/w/[slug]` + OG image + "Salin untuk grup WA", notifikasi ke penyedia, expiry & perpanjang
- [ ] Jasa diperlakukan setara (tarif per trip/jam, jadwal, rute) — "service requests"
- [ ] Approval kontak manual, inbox, Web Push, email digest
- [ ] Cron harian (expire, rematch, konfirmasi "masih ada?")
- [ ] Lapor + moderasi kata kunci + rate limit
- [ ] Instrumentasi `events` + query metrik
- [ ] Golden set 40 pesan, target akurasi PRD §9

### M3 — Uji pengguna (11–16 Des)
- [ ] Rekrut 15 mahasiswa (campuran maba & angkatan akhir)
- [ ] Protokol: 3 tugas cari + 1 tugas posting, Oper vs grup WA (dataset sama, urutan diacak), SUS
- [ ] Analisis: finding success, time-to-compare-3, seller time-to-publish
- [ ] Perbaikan cepat dari temuan, laporan akhir

### Setelah hackathon
Bot WA/Telegram · embedding search · reputasi · multi-kampus · kampanye "Oper sebelum pulang" (Jun–Agu).

## Pembagian kerja (4 orang, paralel sejak M0)

Pembagian per **area kepemilikan** supaya minim konflik file. Silakan tukar orangnya.

| Peran | Area / folder | M1 deliverable |
|-------|---------------|----------------|
| **A — Agent & AI** | `lib/agent/**`, `tests/fixtures`, `scripts/eval-extract.ts` | `extractListings`, `parseSearch`, fallback lengkap + unit test, golden set 20 |
| **B — Data & backend** | `supabase/**`, `app/api/**`, `lib/supabase` | Migrasi, RLS, RPC search/match/get_contact, route handler ingest/publish/search/wanted/contact, seed |
| **C — UI seller & PWA** | `app/(app)/new`, `share-target`, `manifest.ts`, `sw.ts`, `components/draft-*`, `split-animation` | Alur paste/share → review → publish yang cantik; PWA terinstal |
| **D — UI buyer** | `explore`, `l/[id]`, `compare`, `wanted`, `inbox`, `components/listing-card`, `compare-*`, `filter-chips` | Feed, search, compare, detail, minta kontak, notifikasi realtime |

Kontrak antar-peran ditetapkan **pertama kali** (jam pertama M0) di `lib/agent/schemas.ts` dan `lib/supabase/types.ts`. Sampai API B jadi, C dan D memakai mock dari fixtures yang sama.

## Definition of Done (per fitur)
- Berjalan di mobile (375px) dan desktop
- RLS diuji untuk kasus "bukan pemilik" dan "bukan email kampus"
- Ada state loading, kosong, dan error
- Fallback jalan dengan `AGENT_DISABLED=1` (untuk fitur ber-agent)

## Checklist hari-H demo
- [ ] Kuota OpenAI cukup + `AGENT_DISABLED` siap sebagai saklar darurat
- [ ] 2 akun demo login di HP (seller) & laptop (buyer) sebelum naik panggung
- [ ] PWA terinstal di HP, share target diuji pagi itu
- [ ] Data seed segar (`created_at` relatif ke hari demo)
- [ ] Video cadangan 3 menit
