import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BadgeCheck, CheckCircle2, ClipboardList, HandCoins, Map as MapIcon, Megaphone, MessageCircle, MessagesSquare, Scale, Search, SearchX, ShieldCheck, Star, Store, UserRound, Users } from "lucide-react";
import { AREAS, CATEGORIES } from "@oper/be/domain";
import { provider, service } from "@oper/be/seed";
import { Logo } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import { DemoPhone } from "@/components/landing/DemoPhone";
import { HeroSearch } from "@/components/landing/HeroSearch";
import { LandingMap } from "@/components/landing/LandingMap";
import { AnnouncementBar, FlowTabs, LandingHeader } from "@/components/landing/Interactive";
import { photoFor } from "@/lib/photos";
import { CatIcon } from "@/components/icons";
import { StreetPattern } from "@/components/landing/StreetPattern";

const container = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

function Polaroid({ src, caption, tilt, tape = 0, className = "" }: { src: string; caption: string; tilt: number; tape?: number; className?: string }) {
  return (
    <figure className={`relative bg-white p-2 pb-1.5 shadow-[0_18px_30px_-18px_#0f2c2099] ring-1 ring-ink/10 ${className}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <span className="tape" style={{ top: -10, left: "calc(50% - 36px)", ["--tilt" as string]: `${tape}deg` }} />
      <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
        <Photo src={src} alt="" />
      </div>
      <figcaption className="px-1 pt-1.5 font-hand text-[15px] leading-tight text-ink sm:text-[17px]">{caption}</figcaption>
    </figure>
  );
}

function SectionHead({ title, sub, dark = false }: { title: ReactNode; sub: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-8 grid gap-4 sm:mb-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
      <h2 className={`max-w-3xl text-balance font-serif text-[30px] leading-[1.08] tracking-[-0.01em] sm:text-[48px] ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      <p className={`max-w-lg text-[15px] leading-relaxed sm:text-[17px] lg:pb-1 ${dark ? "text-white/70" : "text-muted"}`}>{sub}</p>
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
  { q: "Bagaimana pembayarannya?", a: "Bayar langsung ke penyedia (tunai atau transfer), lalu tandai sudah bayar di chat supaya tercatat. Opsi bayar lewat Oper dengan dana ditahan sampai kamu konfirmasi selesai masih berupa simulasi di prototipe ini." },
  { q: "Bagaimana saya tahu penyedia bisa dipercaya?", a: "Lihat tanda nomor terverifikasi, jumlah pekerjaan selesai, persentase yang merekomendasikan, dan waktu balas. Semua dari rekam jejak di Oper, bukan klaim sendiri." },
  { q: "Apakah AI bisa mengarang tarif?", a: "Jawaban AI hanya memakai data jasa yang ada dan selalu menyebut sumbernya. Angka yang tidak ada di data disaring dan diganti \"tidak disebut, tanyakan lewat chat\"." },
  { q: "Apakah nomor HP saya terlihat orang lain?", a: "Tidak perlu membagikan nomor. Semua percakapan di chat Oper. Kontak di teks yang kamu tempel disamarkan sebelum diproses AI." },
  { q: "Saya punya keahlian, bagaimana mulai menawarkan jasa?", a: "Pilih \"Tawarkan jasa\", ceritakan jasamu dengan bahasa sendiri. AI menyiapkan profil berisi paket, tarif, area, dan jadwal untuk kamu periksa." },
];


const RINA = service("s-rina-laundry")!;
const RINA_P = provider(RINA.providerId);

export default function Landing() {
  const rinaRate = Math.round((RINA_P.recommendYes / RINA_P.recommendTotal) * 50) / 10;
  return (
    <div className="lp bg-kertas text-ink">
      <a href="#konten" className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke konten
      </a>
      <AnnouncementBar />
      <LandingHeader />
      <main id="konten">
        <section className="relative overflow-hidden border-b border-line">
          <LandingMap decor />
          <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,#f5f6f2_0%,#f5f6f2f0_45%,#f5f6f2b3_100%)] lg:bg-[linear-gradient(90deg,#f5f6f2_0%,#f5f6f2f0_36%,#f5f6f266_56%,#f5f6f20d_100%)]" />
          <div className={`${container} relative z-[2] grid gap-12 pb-16 pt-12 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:pb-20 lg:pt-20`}>
            <div className="lp-enter">
              <h1 className="max-w-[620px] text-balance font-serif text-[42px] leading-[1.03] tracking-[-0.015em] sm:text-[62px] lg:text-[74px]">Butuh bantuan dekat sini? Oper aja.</h1>
              <p className="mt-5 max-w-[520px] text-[16px] leading-relaxed text-muted sm:text-[18px]">Laundry, angkut, servis, les, dan tukang dari tetangga sekitarmu. Tarif, jadwal, dan hasil kerjanya kelihatan sebelum kamu chat.</p>
              <div className="mt-8 max-w-[560px]">
                <HeroSearch />
              </div>
              <p className="mt-6 text-[14px] text-muted">
                Tidak ketemu?{" "}
                <Link href="/masuk?mode=demo&next=%2Fneed%2Fnew" className="font-semibold text-moss underline-offset-4 hover:underline">
                  Posting kebutuhanmu
                </Link>
                , biar penyedia yang datang.
              </p>
              <p className="mt-8 font-hand text-[22px] leading-none text-moss sm:text-[26px]">Dari tetangga, untuk tetangga.</p>
            </div>

            <div className="lp-enter relative mx-auto [animation-delay:120ms] lg:mr-10">
              <span aria-hidden className="absolute -right-14 -top-10 h-56 w-56 rounded-full bg-lime sm:h-72 sm:w-72" />
              <span aria-hidden className="absolute -bottom-6 -left-8 h-20 w-20 rounded-full bg-forest" />
              <div className="relative">
                <DemoPhone />
              </div>
              <div className="ticket absolute -left-64 top-[7%] z-10 hidden w-[236px] -rotate-3 p-3 xl:block">
                <div className="flex items-center gap-2.5">
                  <span className="ticket-ico">
                    <CatIcon code="laundry" size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-bold leading-tight">{RINA.title}</p>
                    <p className="flex items-center gap-1 text-[12px] text-muted">
                      {RINA_P.name} <BadgeCheck size={12} className="text-moss" aria-label="Nomor terverifikasi" />
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 flex items-end justify-between border-t border-dashed border-ink/25 pt-2">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-moss">
                    <Star size={12} className="fill-[#e5a50a] text-[#e5a50a]" aria-hidden /> {rinaRate.toLocaleString("id-ID")}, {RINA_P.completed} selesai
                  </span>
                  <b className="text-[14px] tabular-nums">Rp7.000/kg</b>
                </div>
              </div>
              <div className="sticky-note absolute -left-60 bottom-[12%] z-10 hidden w-[230px] rotate-[-4deg] px-4 pb-3 pt-4 xl:block">
                <span className="tape" style={{ top: -10, left: "34%", ["--tilt" as string]: "3deg" }} />
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-moss">
                  <Megaphone size={13} /> Butuh
                </span>
                <p className="mt-1 font-hand text-[18px] leading-[1.15]">angkut lemari sabtu pagi, sekeloa ke cisitu. fee 100rb</p>
                <p className="mt-1.5 text-[11.5px] text-muted">3 penyedia menawarkan</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="kategori-judul" className="py-14 sm:py-24">
          <div className={container}>
            <h2 id="kategori-judul" className="font-serif text-[24px] tracking-[-0.01em] sm:text-[30px]">
              Jasa yang dicari tetangga
            </h2>
            <ul className="-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
              {CATEGORIES.map((c) => (
                <li key={c.code} className="w-[140px] shrink-0 snap-start sm:w-auto">
                  <Link href={`/masuk?mode=demo&next=${encodeURIComponent(`/search?cat=${c.code}`)}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden rounded-[20px] bg-subtle">
                      <Photo src={photoFor(c.code, 1, 400, 500)} alt="" className="transition-transform duration-500 group-hover:scale-[1.04]" />
                    </div>
                    <p className="mt-2 text-[14px] font-semibold group-hover:text-moss">{c.label}</p>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[12px] text-muted-2">Foto ilustrasi dari Unsplash.</p>
          </div>
        </section>

        <section id="masalah" className="scroll-mt-24 border-t border-line bg-white py-14 sm:py-24">
          <div className={container}>
            <SectionHead title="Ada yang bisa bantu? Jawabannya tersebar." sub="Jasa sehari-hari di sekitar kita banyak, dari warga, usaha kecil, sampai mahasiswa. Yang sulit adalah menemukan, membandingkan, dan memercayainya." />
            <div className="grid gap-x-5 gap-y-8 pt-2 sm:grid-cols-2 xl:grid-cols-4">
              {PAIN.map((p, i) => (
                <article key={p.title} className="relative rounded-[18px] border border-line bg-kertas p-5 pt-7 sm:p-6 sm:pt-8" style={{ transform: `rotate(${[-1, 0.8, -0.6, 1.1][i]}deg)` }}>
                  <span className="tape" style={{ top: -9, left: "calc(50% - 36px)", ["--tilt" as string]: `${[3, -4, 2, -3][i]}deg` }} />
                  <div className="flex items-center justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-moss [&>svg]:h-5 [&>svg]:w-5">{p.icon}</span>
                    <span className="font-hand text-[17px] text-moss">{p.who}</span>
                  </div>
                  <h3 className="mt-5 font-serif text-[19px] leading-snug sm:text-[21px]">{p.title}</h3>
                  <ul className="mt-3 space-y-2 text-[14px] leading-relaxed text-ink-soft">
                    {p.points.map((x) => (
                      <li key={x} className="flex gap-2.5">
                        <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-moss/60" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="scroll-mt-24 py-14 sm:py-24">
          <div className={container}>
            <SectionHead title="Dua pintu masuk, satu tempat ngobrol." sub="Cari sendiri kalau sudah tahu yang dibutuhkan. Posting kebutuhan kalau ingin penyedia yang datang. Keduanya bertemu di chat yang mencatat kesepakatan." />
            <FlowTabs tabs={FLOWS} />
          </div>
        </section>

        <section id="fitur" className="scroll-mt-24 pb-14 sm:pb-24">
          <div className={container}>
            <SectionHead title="Kesepakatan jelas, dari tanya sampai selesai." sub="Bukan sekadar daftar kontak. Setiap langkah punya bentuk yang sama untuk semua orang, jadi lebih sedikit salah paham." />
            <div className="relative grid gap-10 overflow-hidden rounded-[28px] bg-forest p-6 text-white sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
              <StreetPattern tone="dark" />
              <span aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lime/90" />
              <div className="relative">
                <h3 className="font-serif text-[27px] leading-tight sm:text-[38px]">Chat yang mencatat, bukan japri yang hilang.</h3>
                <ul className="mt-6 space-y-3 text-[15px] text-white/80">
                  {["Tulis kebutuhan dengan bahasa sendiri, dirapikan jadi kartu", "Penyedia membalas dengan tarif dan waktu yang jelas", "Bayar, kerjakan, selesai: setiap langkah tercatat di panel pekerjaan", "Konfirmasi dan ulasanmu masuk ke profil penyedia"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" />
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href="/masuk?mode=demo" className="ink-sticker mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-lime px-6 text-[15px] font-semibold text-ink hover:bg-[#e0ea78]">
                  Coba alurnya <ArrowRight size={16} />
                </Link>
              </div>
              <div className="relative mx-auto w-full max-w-[380px] space-y-3 text-ink">
                <div className="ticket ml-auto w-[88%] rotate-[1.5deg] p-4">
                  <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-info">
                    <ClipboardList size={14} /> Kartu kebutuhan
                  </p>
                  <p className="mt-1 text-[15px] font-semibold">Angkut lemari, Sekeloa ke Cisitu</p>
                  <p className="text-[13px] text-muted">Sabtu 08.00, budget Rp100.000</p>
                </div>
                <div className="ticket w-[88%] -rotate-[1.2deg] p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-[12px] font-bold text-brand-lo">PA</span>
                    <div>
                      <p className="text-[14px] font-semibold">Pak Asep</p>
                      <p className="text-[12px] text-muted">31 pekerjaan selesai, balas ±12 mnt</p>
                    </div>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-[12.5px] font-semibold text-moss">
                    <HandCoins size={14} /> Kartu penawaran
                  </p>
                  <p className="font-serif text-[30px] leading-tight">Rp120.000</p>
                  <p className="text-[13px] text-muted">Sabtu 08.30, termasuk 1 helper</p>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-full border border-line-strong px-4 py-1.5 text-[12.5px] font-semibold">Tolak</span>
                    <span className="rounded-full bg-moss px-4 py-1.5 text-[12.5px] font-semibold text-white">Terima</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["Disepakati", "Dibayar", "Dikerjakan", "Selesai", "Dikonfirmasi"].map((x, i) => (
                    <span key={x} className={`rounded-full px-3 py-1 text-[12px] font-semibold ${i < 3 ? "bg-lime text-forest" : "bg-white/10 text-white/70"}`}>
                      {x}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <div key={f.title} className="h-full rounded-[20px] border border-line bg-white p-5 sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-soft text-moss">{f.icon}</span>
                  <h3 className="mt-4 font-serif text-[18px] leading-snug sm:text-[19px]">{f.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="kepercayaan" className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-24">
          <div className={container}>
            <SectionHead title="Satu aturan untuk semua. Tanpa KTP." sub="Kepercayaan dibangun dari hal yang bisa dibuktikan: nomor terverifikasi, pekerjaan selesai, foto hasil kerja, dan ulasan pelanggan. Status atau institusi tidak dipakai." />
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-label="Tingkat kepercayaan, dari tamu sampai berpengalaman">
              {TRUST.map((t, i) => (
                <li key={t.tier} className="relative rounded-[20px] border border-line bg-kertas p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-dashed border-moss bg-white text-moss" style={{ transform: `rotate(${[-8, 5, -4, 7][i]}deg)` }}>{t.icon}</span>
                    <span className="font-hand text-[17px] text-moss">tingkat {i + 1}</span>
                  </div>
                  <p className="mt-4 font-serif text-[19px]">{t.tier}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-muted">{t.can}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10 grid gap-4 text-[14px] text-ink-soft sm:grid-cols-3">
              {["Tidak mengumpulkan KTP, status, institusi, atau lokasi real-time", "Isi chat tidak dikirim ke AI; kontak disamarkan sebelum diproses", "Mengikuti prinsip UU No. 27/2022 tentang Pelindungan Data Pribadi"].map((t) => (
                <p key={t} className="flex gap-3">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-moss" />
                  {t}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section id="area" className="scroll-mt-24 py-14 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center`}>
            <div>
              <h2 className="text-balance font-serif text-[30px] leading-[1.08] tracking-[-0.01em] sm:text-[48px]">Mulai dari sekitar Ganesha dan Jatinangor.</h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted sm:text-[17px]">Lokasi cukup di tingkat area. Area tetangga ikut tampil dengan label &quot;area sebelah&quot;, tanpa titik lokasi persis. Kategori dan area bisa dikonfigurasi untuk lingkungan lain.</p>
            </div>
            <ul className="flex flex-wrap gap-2.5" aria-label="Area pilot">
              {AREAS.map((a) => (
                <li key={a.code} className="street-sign">
                  {a.label}
                </li>
              ))}
            </ul>
            <div aria-hidden className="relative grid grid-cols-3 gap-3 pt-4 sm:gap-5 lg:col-span-2 lg:mx-auto lg:w-[60%] lg:gap-8">
              <Polaroid src={photoFor("laundry", 2, 400, 500)} caption="laundry kiloan, sekeloa" tilt={-3} tape={4} />
              <Polaroid src={photoFor("angkut", 1, 400, 500)} caption="pindahan ke cisitu" tilt={2} tape={-3} className="translate-y-4" />
              <Polaroid src={photoFor("les", 0, 400, 500)} caption="les kalkulus, dago" tilt={-1.5} tape={2} />
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 border-t border-line bg-white py-14 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="font-serif text-[32px] leading-[1.08] tracking-[-0.01em] sm:text-[48px]">Yang sering ditanyakan.</h2>
              <p className="mt-4 font-hand text-[21px] text-moss">masih bingung? coba demonya saja.</p>
            </div>
            <div className="flex flex-col gap-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-[18px] border border-line bg-kertas px-5 py-4 open:bg-white open:shadow-[0_10px_30px_-14px_#17211c26]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold sm:text-[16px]">
                    {f.q}
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[18px] leading-none transition-transform group-open:rotate-45 group-open:bg-moss group-open:text-white">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[14px] leading-relaxed text-muted sm:text-[15px]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Ajakan" className="py-14 sm:py-20">
          <div className={container}>
            <div className="relative overflow-hidden rounded-[28px] bg-forest text-white lg:min-h-[480px]">
              <StreetPattern tone="dark" />
              <span aria-hidden className="absolute -bottom-24 right-[6%] h-72 w-72 rounded-full bg-lime" />
              <span aria-hidden className="absolute right-[34%] top-10 hidden h-14 w-14 rounded-full bg-stone/80 sm:block" />
              <div aria-hidden className="absolute right-[5%] top-12 hidden w-[32%] max-w-[360px] lg:block">
                <Polaroid src={photoFor("bersih", 0, 500, 620)} caption="kamar beres sebelum UAS" tilt={4} tape={-4} className="ml-auto w-[66%]" />
                <Polaroid src={photoFor("servis", 1, 400, 500)} caption="laptop hidup lagi" tilt={-5} tape={3} className="-mt-28 w-[48%]" />
              </div>
              <div className="relative p-7 sm:p-12 lg:max-w-[58%] lg:p-14">
                <h2 className="text-balance font-serif text-[32px] leading-[1.06] tracking-[-0.01em] sm:text-[58px]">Kebutuhanmu, dioper ke tetangga yang bisa.</h2>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/75">Masuk dengan akun demo dalam satu klik, atau daftar dan pilih apakah kamu ingin mencari atau menawarkan jasa.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/masuk?mode=demo" className="ink-sticker inline-flex min-h-12 items-center gap-2 rounded-full bg-lime px-6 text-[15px] font-semibold text-ink hover:bg-[#e0ea78]">
                    Coba demo <ArrowRight size={17} />
                  </Link>
                  <Link href="/masuk?mode=daftar" className="ink-sticker inline-flex min-h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-ink">
                    Daftar gratis
                  </Link>
                </div>
                <div aria-hidden className="mt-10 grid grid-cols-2 gap-4 pr-6 lg:hidden">
                  <Polaroid src={photoFor("bersih", 0, 400, 500)} caption="kamar beres" tilt={-3} tape={3} />
                  <Polaroid src={photoFor("servis", 1, 400, 500)} caption="laptop hidup lagi" tilt={3} tape={-3} className="translate-y-3" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden bg-forest-deep text-white">
        <div className={container}>
          <div className="grid gap-10 border-b border-white/10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo size={28} light />
              <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-white/55">Direktori jasa lokal yang bisa dicari dan diajak ngobrol, plus papan kebutuhan dua arah. Untuk warga, usaha kecil, dan mahasiswa.</p>
            </div>
            <div>
              <p className="font-hand text-[19px] text-lime">Jelajah</p>
              <ul className="mt-3 space-y-2.5 text-[14px] text-white/65">
                {[["#masalah", "Masalah"], ["#cara-kerja", "Cara kerja"], ["#fitur", "Fitur"], ["#kepercayaan", "Kepercayaan"], ["#faq", "FAQ"]].map(([h, l]) => (
                  <li key={h}>
                    <a href={h} className="hover:text-white">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-hand text-[19px] text-lime">Aplikasi</p>
              <ul className="mt-3 space-y-2.5 text-[14px] text-white/65">
                {[["/masuk", "Masuk"], ["/masuk?mode=daftar", "Daftar"], ["/masuk?mode=demo", "Coba demo"]].map(([h, l]) => (
                  <li key={h}>
                    <Link href={h} className="hover:text-white">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6 text-[12px] leading-relaxed text-white/45">
            <p>© 2026 Tim Gedagedigedagedahack. Prototipe STACK 2026 (GDGoC ITB), Case 2.</p>
            <p>Data penyedia adalah simulasi. Foto ilustrasi dari Unsplash.</p>
          </div>
          <div aria-hidden className="select-none pb-[0.08em] font-serif text-[clamp(80px,22vw,300px)] leading-[0.95] tracking-[-0.03em] text-lime">
            oper
          </div>
        </div>
      </footer>
    </div>
  );
}
