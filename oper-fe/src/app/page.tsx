import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BadgeCheck, CheckCircle2, ClipboardList, HandCoins, Map as MapIcon, Megaphone, MessageCircle, MessagesSquare, Scale, Search, SearchX, ShieldCheck, Store, UserRound, Users } from "lucide-react";
import { AREAS, CATEGORIES } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { FieldMap, StreetPattern } from "@/components/landing/FieldMap";
import { HeroPhone } from "@/components/landing/HeroPhone";
import { AnnouncementBar, FlowTabs, LandingHeader } from "@/components/landing/Interactive";

const container = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

function SectionHead({ title, sub, dark = false }: { title: ReactNode; sub: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-8 grid gap-4 sm:mb-10 lg:mb-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
      <h2 className={`max-w-3xl text-balance font-serif text-[28px] leading-[1.1] tracking-[-0.01em] sm:text-[46px] lg:text-[52px] ${dark ? "text-street" : "text-ink"}`}>{title}</h2>
      <p className={`max-w-lg text-[14px] leading-relaxed sm:text-[17px] lg:pb-1 ${dark ? "text-street/70" : "text-muted"}`}>{sub}</p>
    </div>
  );
}

const PAIN = [
  { icon: <SearchX size={22} />, who: "Peminta", title: "Tidak tahu siapa yang ada di dekatnya", points: ["Cek grup WA, story, dan X satu per satu", "Pertanyaan \"ada yang tahu laundry dekat sini?\" sering tanpa jawaban"] },
  { icon: <Scale size={22} />, who: "Peminta", title: "Tarif dan jadwal tidak bisa dibandingkan", points: ["Format bebas: \"8rb\", \"murah kak\", \"DM aja\"", "Keputusan lambat, salah pilih"] },
  { icon: <Store size={22} />, who: "Penyedia", title: "Penyedia kecil sulit ditemukan", points: ["Laundry rumahan dan tukang panggilan tidak ada di grup mahasiswa", "Hanya mengandalkan mulut ke mulut"] },
  { icon: <MessagesSquare size={22} />, who: "Keduanya", title: "Kesepakatan tidak tercatat", points: ["Tanya-jawab tarif tersebar di japri", "Salah paham dan batal mendadak"] },
];

const FLOWS = [
  {
    label: "Cari sendiri",
    steps: [
      { title: "Ketik bebas", text: "\"laundry antar jemput di bawah 8rb/kg\" langsung jadi filter yang bisa diubah.", icon: <Search size={22} /> },
      { title: "Bandingkan", text: "Tarif, jadwal, area, dan rekam jejak dalam format yang sama.", icon: <Scale size={22} /> },
      { title: "Chat penyedia", text: "Kirim kartu kebutuhan, terima kartu penawaran berisi tarif dan waktu.", icon: <MessageCircle size={22} /> },
      { title: "Selesai & konfirmasi", text: "Pekerjaan tercatat sampai selesai. Konfirmasimu menambah rekam jejak.", icon: <CheckCircle2 size={22} /> },
    ],
  },
  {
    label: "Posting kebutuhan",
    steps: [
      { title: "Tulis kebutuhan", text: "\"angkut lemari sabtu pagi sekeloa ke cisitu, fee 100rb\" dirapikan jadi kartu.", icon: <ClipboardList size={22} /> },
      { title: "Penyedia dikabari", text: "Muncul di papan Sekitar dan dikabarkan ke penyedia yang cocok kategori dan areanya.", icon: <Megaphone size={22} /> },
      { title: "Penawaran masuk", text: "Penyedia menekan \"Tawarkan bantuan\" dan mengirim penawaran lewat chat.", icon: <HandCoins size={22} /> },
      { title: "Pilih yang pas", text: "Bandingkan penawaran dan rekam jejak, lalu terima satu.", icon: <BadgeCheck size={22} /> },
    ],
  },
];

const FEATURES = [
  { icon: <Search size={20} />, title: "Cari dengan bahasa sehari-hari", text: "Slang harga, typo, dan bahasa campur dipahami. Hasil langsung muncul tanpa menunggu AI." },
  { icon: <MapIcon size={20} />, title: "Agen Cari + peta area", text: "Agen mencarikan penyedia terdekat dan menanyakan kesediaan mereka untukmu." },
  { icon: <MapIcon size={20} />, title: "Pesan sekarang & pantau", text: "Pesan langsung dari profil jasa, lalu pantau status dan perjalanan penjual di halaman pesanan." },
  { icon: <Megaphone size={20} />, title: "Papan Butuh dua arah", text: "Tidak ketemu? Posting kebutuhan + fee, biar penyedia sekitar yang datang." },
];

const TRUST = [
  { icon: <UserRound size={18} />, tier: "Tamu", can: "Jelajah, cari, dan lihat profil jasa" },
  { icon: <Users size={18} />, tier: "Akun", can: "Chat, posting kebutuhan, simpan jasa" },
  { icon: <ShieldCheck size={18} />, tier: "Nomor terverifikasi", can: "Menawarkan jasa dan mengirim penawaran" },
  { icon: <BadgeCheck size={18} />, tier: "Berpengalaman", can: "≥ 3 pekerjaan selesai dengan konfirmasi" },
];

const FAQ = [
  { q: "Apakah Oper hanya untuk mahasiswa?", a: "Tidak. Warga, usaha kecil, dan mahasiswa memakai akun, alur, dan aturan yang sama. Oper tidak menanyakan status atau institusi." },
  { q: "Bagaimana pembayarannya?", a: "Transaksi langsung antara peminta dan penyedia. Oper mencatat kesepakatan (tarif, waktu, catatan) lewat kartu penawaran, tetapi tidak memproses uang." },
  { q: "Bagaimana saya tahu penyedia bisa dipercaya?", a: "Lihat tanda nomor terverifikasi, jumlah pekerjaan selesai, persentase yang merekomendasikan, dan waktu balas. Semua dari rekam jejak di Oper, bukan klaim sendiri." },
  { q: "Apakah AI bisa mengarang tarif?", a: "Jawaban AI hanya memakai data jasa yang ada dan selalu menyebut sumbernya. Angka yang tidak ada di data disaring dan diganti \"tidak disebut, tanyakan lewat chat\"." },
  { q: "Apakah nomor HP saya terlihat orang lain?", a: "Tidak perlu membagikan nomor. Semua percakapan di chat Oper. Kontak di teks yang kamu tempel disamarkan sebelum diproses AI." },
  { q: "Saya punya keahlian, bagaimana mulai menawarkan jasa?", a: "Pilih \"Tawarkan jasa\", ceritakan jasamu dengan bahasa sendiri. AI menyiapkan profil berisi paket, tarif, area, dan jadwal untuk kamu periksa." },
];

const TILTS = [-1.6, 1.2, -0.8, 1.8];

export default function Landing() {
  return (
    <div className="lp bg-kertas text-ink">
      <a href="#konten" className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke konten
      </a>
      <AnnouncementBar />
      <LandingHeader />
      <main id="konten">
        <section className="relative -mt-[4.5rem] overflow-hidden bg-forest pt-[4.5rem] text-street">
          <StreetPattern tone="dark" />
          <div className={`${container} relative z-10 pb-10 pt-12 sm:pb-14 sm:pt-16`}>
            <div className="lp-enter grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end lg:gap-16">
              <h1 className="max-w-[820px] text-balance font-serif text-[38px] leading-[1.04] tracking-[-0.01em] sm:text-[60px] lg:text-[76px]">Butuh bantuan dekat sini? Oper aja.</h1>
              <div className="lg:pb-3">
                <p className="max-w-[460px] text-[15px] leading-relaxed text-street/80 sm:text-[17px]">Laundry, angkut, jastip, servis, dan tukang di sekitarmu, dengan tarif dan rekam jejak yang jelas. Tidak ketemu? Tulis kebutuhanmu, biar penyedia yang datang.</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href="/masuk?mode=demo" className="lp-btn lp-btn-lime">
                    Coba sekarang <ArrowRight size={17} />
                  </Link>
                  <a href="#cara-kerja" className="lp-btn lp-btn-line">
                    Lihat cara kerja
                  </a>
                </div>
              </div>
            </div>
            <div className="lp-enter fm-wrap mt-10 [animation-delay:120ms] sm:mt-12">
              <FieldMap />
              <div className="fm-phone">
                <HeroPhone />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
              <p className="font-hand text-[22px] leading-none text-lime sm:text-[30px]">Dari tetangga, untuk tetangga.</p>
              <p className="text-[14px] text-street/60">Pilot di sekitar Ganesha, Dago, Cisitu, Sekeloa, dan Jatinangor.</p>
            </div>
          </div>
        </section>

        <section id="masalah" className="relative scroll-mt-24 py-12 sm:py-24">
          <div className={container}>
            <SectionHead title="Ada yang bisa bantu? Jawabannya tersebar." sub="Jasa sehari-hari di sekitar kita banyak, dari warga, usaha kecil, sampai mahasiswa. Yang sulit adalah menemukan, membandingkan, dan memercayainya." />
            <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 sm:gap-y-10 xl:grid-cols-4">
              {PAIN.map((p, i) => (
                <article key={p.title} className="paper-card relative px-4 pb-5 pt-6 sm:px-5 sm:pb-6 sm:pt-7" style={{ transform: `rotate(${TILTS[i]}deg)` }}>
                  <span className="tape" style={{ top: -9, left: "calc(50% - 36px)", ["--tilt" as string]: `${-TILTS[i] * 2}deg` }} />
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-ink bg-lime sm:h-10 sm:w-10 [&>svg]:h-[18px] [&>svg]:w-[18px] sm:[&>svg]:h-[22px] sm:[&>svg]:w-[22px]">{p.icon}</span>
                    <span className="font-hand text-[16px] text-moss">{p.who}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-[18px] leading-snug sm:mt-4 sm:text-[21px]">{p.title}</h3>
                  <ul className="mt-3 space-y-2 text-[13.5px] sm:text-[14.5px] leading-relaxed text-ink-soft">
                    {p.points.map((x) => (
                      <li key={x} className="flex gap-2.5">
                        <span className="mt-[9px] h-[5px] w-[5px] shrink-0 rotate-45 bg-moss" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="relative scroll-mt-24 overflow-hidden bg-[#e4e3d9] py-12 sm:py-24">
          <StreetPattern />
          <div className={`${container} relative`}>
            <SectionHead title="Dua pintu masuk, satu tempat ngobrol." sub="Cari sendiri kalau sudah tahu yang dibutuhkan. Posting kebutuhan kalau ingin penyedia yang datang. Keduanya bertemu di chat yang mencatat kesepakatan." />
            <FlowTabs tabs={FLOWS} />
          </div>
        </section>

        <section id="fitur" className="scroll-mt-24 py-12 sm:py-24">
          <div className={container}>
            <SectionHead title="Kesepakatan jelas, dari tanya sampai selesai." sub="Bukan sekadar daftar kontak. Setiap langkah punya bentuk yang sama untuk semua orang, jadi lebih sedikit salah paham." />
            <div className="relative grid gap-10 overflow-hidden rounded-[18px] bg-forest p-5 text-street sm:rounded-[22px] sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-12">
              <StreetPattern tone="dark" />
              <span aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/90" />
              <span aria-hidden className="absolute bottom-10 right-[44%] h-10 w-10 rounded-full bg-stone/70" />
              <div className="relative">
                <h3 className="font-serif text-[24px] leading-tight sm:text-[38px]">Chat yang mencatat, bukan japri yang hilang.</h3>
                <ul className="mt-5 space-y-3 text-[14px] text-street/80 sm:mt-6 sm:text-[15px]">
                  {["Tulis kebutuhan dengan bahasa sendiri, dirapikan jadi kartu", "Penyedia membalas dengan tarif dan waktu yang jelas", "Terima, lalu status pekerjaan tercatat sampai selesai", "Konfirmasi selesai menambah rekam jejak penyedia"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" />
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href="/masuk?mode=demo" className="lp-btn lp-btn-lime mt-8">
                  Coba alurnya <ArrowRight size={16} />
                </Link>
              </div>
              <div className="relative mx-auto w-full max-w-[360px] space-y-3">
                <div className="paper-card ml-auto w-[90%] rotate-[1.5deg] p-3.5 text-ink">
                  <p className="flex items-center gap-1.5 font-hand text-[15px] font-bold text-info">
                    <ClipboardList size={14} /> Kartu kebutuhan
                  </p>
                  <p className="mt-1 text-[14px] font-semibold">Angkut lemari, Sekeloa ke Cisitu</p>
                  <p className="text-[12.5px] text-muted">Sabtu 08.00, budget Rp100.000</p>
                </div>
                <div className="paper-card w-[90%] -rotate-[1.2deg] p-3.5 text-ink">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-ink bg-lime text-[12px] font-bold">PA</span>
                    <div>
                      <p className="text-[13.5px] font-semibold">Pak Asep</p>
                      <p className="text-[11.5px] text-muted">31 pekerjaan selesai, balas ±12 mnt</p>
                    </div>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 font-hand text-[15px] font-bold text-moss">
                    <HandCoins size={14} /> Kartu penawaran
                  </p>
                  <p className="font-serif text-[28px] leading-tight">Rp120.000</p>
                  <p className="text-[12.5px] text-muted">Sabtu 08.30, termasuk 1 helper</p>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-md border-[1.5px] border-ink px-3 py-1 text-[12px]">Tolak</span>
                    <span className="rounded-md border-[1.5px] border-ink bg-moss px-3 py-1 text-[12px] font-semibold text-street">Terima</span>
                  </div>
                </div>
                <p className="pl-2 font-hand text-[18px] text-lime">disepakati, dikerjakan, selesai.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <div key={f.title} className="h-full rounded-[10px] border-[1.5px] border-ink/80 bg-street p-5 sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-ink bg-lime">{f.icon}</span>
                  <h3 className="mt-4 font-serif text-[17px] leading-snug sm:mt-5 sm:text-[19px]">{f.title}</h3>
                  <p className="mt-2 text-[13.5px] sm:text-[14.5px] leading-relaxed text-muted">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="kepercayaan" className="relative scroll-mt-24 overflow-hidden bg-forest py-16 text-street sm:py-24">
          <StreetPattern tone="dark" />
          <div className={`${container} relative`}>
            <SectionHead dark title="Satu aturan untuk semua. Tanpa KTP." sub="Kepercayaan dibangun dari hal yang bisa dibuktikan: nomor terverifikasi, pekerjaan selesai, dan konfirmasi pelanggan. Status atau institusi tidak dipakai." />
            <ol className="grid grid-cols-2 justify-items-center gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4" aria-label="Tingkat kepercayaan, dari tamu sampai berpengalaman">
              {TRUST.map((t, i) => (
                <li key={t.tier} className="flex flex-col items-center text-center">
                  <span className={`rubber-stamp ${i % 2 ? "text-street" : "text-lime"}`} style={{ ["--tilt" as string]: `${[-8, 5, -4, 7][i]}deg` }}>
                    <span className="flex flex-col items-center gap-1.5">
                      {t.icon}
                      <span className="text-[16px]">{t.tier}</span>
                    </span>
                  </span>
                  <p className="mt-6 max-w-[220px] text-[14px] leading-relaxed text-street/70">{t.can}</p>
                </li>
              ))}
            </ol>
            <div className="mt-14 grid gap-4 border-t border-street/15 pt-8 text-[13.5px] sm:text-[14.5px] text-street/75 sm:grid-cols-3">
              {["Tidak mengumpulkan KTP, status, institusi, atau lokasi real-time", "Isi chat tidak dikirim ke AI; kontak disamarkan sebelum diproses", "Mengikuti prinsip UU No. 27/2022 tentang Pelindungan Data Pribadi"].map((t) => (
                <p key={t} className="flex gap-3">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-lime" />
                  {t}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section id="area" className="scroll-mt-24 py-12 sm:py-24">
          <div className={container}>
            <SectionHead title="Mulai dari sekitar Ganesha dan Jatinangor." sub="Kategori dan area bisa dikonfigurasi, jadi pola yang sama bisa dipakai di lingkungan lain." />
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <h3 className="font-hand text-[19px] text-moss sm:text-[22px]">Jasa yang dicari tetangga</h3>
                <ul className="mt-4 flex flex-wrap gap-3">
                  {CATEGORIES.map((c, i) => (
                    <li key={c.code} className="tag-label" style={{ transform: `rotate(${[-1.5, 1, -0.5, 1.5, -1][i % 5]}deg)` }}>
                      <CatIcon code={c.code} size={16} />
                      {c.label}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-hand text-[19px] text-moss sm:text-[22px]">Area pilot</h3>
                <ul className="mt-4 flex flex-wrap gap-2.5">
                  {AREAS.map((a) => (
                    <li key={a.code} className="street-sign">
                      {a.label}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 max-w-md text-[13.5px] sm:text-[14.5px] leading-relaxed text-muted">Lokasi cukup di tingkat area. Area tetangga ikut tampil dengan label &quot;area sebelah&quot;, tanpa titik lokasi persis.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 bg-[#e4e3d9] py-12 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="font-serif text-[30px] leading-[1.08] sm:text-[48px]">Yang sering ditanyakan.</h2>
              <p className="mt-4 font-hand text-[20px] text-moss">masih bingung? coba demonya saja.</p>
            </div>
            <div className="flex flex-col gap-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-[8px] border-[1.5px] border-ink bg-street px-5 py-4 transition-shadow open:shadow-[3px_3px_0_var(--ink)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold sm:text-[16px]">
                    {f.q}
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-ink text-[18px] leading-none transition-transform group-open:rotate-45 group-open:bg-lime">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Ajakan" className="relative overflow-hidden bg-forest text-street">
          <StreetPattern tone="dark" />
          <span aria-hidden className="absolute -bottom-24 right-[8%] h-72 w-72 rounded-full bg-lime" />
          <span aria-hidden className="absolute right-[34%] top-10 h-14 w-14 rounded-full bg-stone/80" />
          <div className={`${container} relative grid items-center gap-9 py-12 sm:py-24 lg:grid-cols-[1.3fr_0.7fr]`}>
            <h2 className="font-serif text-[30px] leading-[1.08] sm:text-[60px]">Kebutuhanmu, dioper ke tetangga yang bisa.</h2>
            <div className="relative">
              <p className="max-w-sm text-[15px] leading-relaxed text-street/75">Masuk dengan akun demo dalam satu klik, atau daftar dan pilih apakah kamu ingin mencari atau menawarkan jasa.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/masuk?mode=demo" className="lp-btn lp-btn-lime">
                  Coba demo <ArrowRight size={17} />
                </Link>
                <Link href="/masuk?mode=daftar" className="lp-btn lp-btn-paper">
                  Daftar gratis
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden bg-forest-deep text-street">
        <div className={container}>
          <div className="grid gap-10 border-b border-street/10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo size={30} light />
              <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-street/55">Direktori jasa lokal yang bisa dicari dan diajak ngobrol, plus papan kebutuhan dua arah. Untuk warga, usaha kecil, dan mahasiswa.</p>
            </div>
            <div>
              <p className="font-hand text-[18px] text-lime">Jelajah</p>
              <ul className="mt-3 space-y-2.5 text-[14px] text-street/70">
                {[["#masalah", "Masalah"], ["#cara-kerja", "Cara kerja"], ["#fitur", "Fitur"], ["#kepercayaan", "Kepercayaan"], ["#faq", "FAQ"]].map(([h, l]) => (
                  <li key={h}>
                    <a href={h} className="hover:text-street">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-hand text-[18px] text-lime">Aplikasi</p>
              <ul className="mt-3 space-y-2.5 text-[14px] text-street/70">
                {[["/masuk", "Masuk"], ["/masuk?mode=daftar", "Daftar"], ["/masuk?mode=demo", "Coba demo"]].map(([h, l]) => (
                  <li key={h}>
                    <Link href={h} className="hover:text-street">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-[12px] leading-relaxed text-street/45">
            <p>© 2026 Tim Gedagedigedagedahack. Prototipe STACK 2026 (GDGoC ITB), Case 2.</p>
            <p>Data penyedia adalah simulasi.</p>
          </div>
          <div aria-hidden className="select-none pb-[0.12em] pt-2 font-serif text-[clamp(80px,22vw,300px)] leading-[1] tracking-[-0.03em] text-lime">
            oper
          </div>
        </div>
      </footer>
    </div>
  );
}
