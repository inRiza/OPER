# Oper

Mengubah postingan chat kampus yang berserakan jadi bursa yang bisa dicari untuk jasa antar-mahasiswa dan barang preloved. Pilot: ITB.

Share pesan WhatsApp → AI memecahnya jadi kartu terstruktur → buyer cari pakai bahasa sehari-hari, bandingkan, dan kalau belum ada, buat kartu **Dicari** yang memberi kabar saat barangnya muncul (bahkan semester depan).

## Dokumen
- [PRD](docs/PRD.md) — masalah, persona, fitur & prioritas, acceptance criteria, metrik
- [Flow](docs/FLOWS.md) — alur seller, buyer, Dicari, matching, status, skenario demo
- [Arsitektur](docs/ARCHITECTURE.md) — stack, struktur repo, skema DB + RLS, desain agent, API
- [Roadmap](docs/ROADMAP.md) — milestone sampai 16 Des, pembagian kerja 4 orang, checklist demo

## Stack
Next.js 15 (PWA + share target) · Supabase (Postgres FTS + pg_trgm, Auth, RLS, Realtime) · OpenAI tool calling dengan fallback rule-based · Vercel

Tim Gedagedigedagedahack — GDGoC ITB STACK 2026, Case 2.
