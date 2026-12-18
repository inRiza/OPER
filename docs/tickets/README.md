# Tiket Final Oper (12–18 Des 2026)

Tiket untuk mengejar [PRD Oper 1.0](../prd-oper-1.0.md). Setiap tiket berisi isi pekerjaan, ketergantungan, dan kriteria
selesai. Tiket dianggap selesai hanya kalau **semua** kriteria selesainya tercentang dan perubahannya sudah ada di deploy.

| File | Isi | Jumlah |
|---|---|---|
| [be.md](be.md) | Database, auth, API, aturan status/uang/kontak, profil penyedia, tes backend + CI | BE-01 … BE-22 |
| [fe.md](fe.md) | Halaman dan komponen, sinkronisasi, dasbor penyedia, pendaftaran penyedia, aksesibilitas | FE-01 … FE-21 |
| [agent.md](agent.md) | Ekstraksi penawaran, cek kelengkapan, validator angka, simulasi penyedia seed, knowledge base layanan, eval | AG-01 … AG-10 |
| [data.md](data.md) | Seed demo, penyedia nyata, golden set, skenario E2E, uji pengguna, metrik | DA-01 … DA-09 |

## Konvensi

- **PIC** mengikuti peran di proposal: **Rizain** data/backend · **Hasri** discovery/UI · **Adhimas** chat/provider · **Rusmin** AI/QA.
- **Prioritas:** **Must** = wajib untuk alur end-to-end dan menjawab juri · **Should** = menaikkan skor, dikerjakan setelah gerbang · **Could** = hanya kalau ada sisa waktu.
- **Status:** ☐ belum · ◐ dikerjakan · ☑ selesai (sudah di deploy). Perbarui kolom status di file tiket saat PR di-merge.
- **Branch dan PR:** `feat/<id>-<ringkas>` (mis. `feat/be-08-atomic-accept`). Satu PR per tiket, judul diawali ID tiket, commit atas nama masing-masing. Ini dipakai sebagai bukti *Development Progress*.
- **Label simulasi:** apa pun yang masih simulasi wajib memakai `SimulatedBadge` (FE-15) dan disebut di README.

## Gerbang

**Senin 14 Des, 22.00:** alur dua akun berjalan di deploy. Peminta di HP memposting kebutuhan atau bertanya ke layanan,
penyedia di laptop melihatnya, mengirim penawaran, peminta menerima (atomik), dan kontak terbuka di kedua akun.

Tiket gerbang: BE-01 … BE-10, FE-01 … FE-04, BE-21 (tes concurrency).
Kalau gerbang belum lolos, semua tiket **Should** dan **Could** dibekukan dan semua orang membantu tiket gerbang.

**Freeze kode:** Jum 18 Des, 15.00. Setelah itu hanya perbaikan bug yang ditemukan saat gladi resik.

## Urutan ketergantungan

```
BE-01 skema ─► BE-02 seed ─► BE-04 katalog ─┐
          └─► BE-03 auth ──► BE-05 kebutuhan ┼─► BE-06 percakapan ─► BE-07 penawaran ─► BE-08 terima atomik ─► BE-10 job
                                             │                                                    │                  │
FE-01 klien API/SWR ◄────────────────────────┘                          BE-09 kontak ◄────────────┘                  │
FE-03 chat sinkron ◄── BE-06                                                                                         ▼
FE-04 timeline + kontak ◄── BE-09, BE-10                    BE-11 pesanan · BE-12 batas waktu · BE-13/14 bayar · BE-15 review
AG-04 simulasi penyedia seed (server) ◄── BE-06, BE-07                    ▼
AG-01 ekstraksi ─► FE-08 Laporan Perbandingan                FE-05 · FE-06 · FE-07 · FE-09
DA-03/04 golden set ─► AG-05 eval ─► FE-13 /status           BE-16 trust ◄── BE-15
```

## Rencana harian

| Hari | Rizain | Hasri | Adhimas | Rusmin |
|---|---|---|---|---|
| **Sab 12** | BE-01, BE-02 | DA-01, rekrut penyedia (DA-06) | Kontrak API BE-06/07 (tipe di `oper-be`) | BE-21 setup CI, DA-03 |
| **Min 13** | BE-03, BE-04, BE-05 | FE-01 (mulai), FE-02 | BE-06 | DA-04, AG-07 |
| **Sen 14** | BE-08 | FE-01 (selesai), wawancara (DA-06) | BE-07, BE-09, BE-10, FE-03 | BE-21 tes concurrency + akses, AG-04 |
| **Sel 15** | BE-13, BE-18, BE-16 | FE-08, FE-15 | BE-11, BE-12, BE-15, FE-04, FE-05 | AG-01, AG-02, AG-03, DA-05 |
| **Rab 16** | BE-14 (sandbox) | FE-07, FE-09, FE-12, uji peminta (DA-07) | BE-17, FE-11, uji penyedia (DA-06) | AG-05, DA-09 |
| **Kam 17** | BE-14 (selesai), OP-01 | FE-06, FE-10, DA-08, OP-02 | DA-02, OP-03 (rekam video) | FE-13, regresi |
| **Jum 18** | Freeze 15.00 · gladi resik ×3 · cek semua link di incognito · **submit 21.00** | | | |

## Pekerjaan non-kode

| ID | Tugas | PIC | Est. | Prioritas |
|---|---|---|---|---|
| OP-01 | README (setup, akses demo, known limitations, hasil tes), `CHANGELOG.md` semifinal → final, `.mailmap`, tag `semifinal` dan `final` | Rizain | 2 j | Must |
| OP-02 | Deck ≤15 slide terhitung, bahasa Inggris, logo STACK 2026 + GDGoC ITB di setiap slide | Semua (Hasri koordinator) | 6 j | Must |
| OP-03 | Video cadangan demo 1080p, gladi resik ×3 dengan timer, latihan Q&A bahasa Inggris | Semua (Adhimas koordinator) | 4 j | Must |
| OP-04 | Salin komentar Juri 2 lengkap dari dashboard | Rizain | 0,5 j | Must |

## Ringkasan estimasi

| Kelompok | Must | Should | Could |
|---|---|---|---|
| BE | 45 j | 17 j | 7 j |
| FE | 22 j | 22 j | 1 j |
| AG | 10 j | 9 j | 5 j |
| DA | 20 j | 3 j | – |
| Non-kode | 12,5 j | – | – |
| **Total** | **±110 j** | **±51 j** | **±13 j** |

Kapasitas tim ±140 jam-orang. **Semua Must + sebagian Should** realistis; Could hanya kalau gerbang lolos lebih cepat.
