import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BadgeCheck, Check, CheckCircle2, ClipboardList, HandCoins, Map as MapIcon, Megaphone, MessageCircle, MessagesSquare, Scale, Search, SearchX, Sparkles, Store } from "lucide-react";
import { AREAS, MAIN_CATEGORIES } from "@oper/be/domain";
import { Logo } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import { DemoPhone } from "@/components/landing/DemoPhone";
import { HeroSearch } from "@/components/landing/HeroSearch";
import { LandingMap } from "@/components/landing/LandingMap";
import { AnnouncementBar, FlowTabs, LandingHeader, Reveal } from "@/components/landing/Interactive";
import { photoFor } from "@/lib/photos";
import { StreetPattern } from "@/components/landing/StreetPattern";

const container = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

function Polaroid({ src, caption, tilt, tape = 0, className = "" }: { src: string; caption: string; tilt: number; tape?: number; className?: string }) {
  return (
    <figure className={`relative bg-white p-2 pb-1.5 shadow-[0_18px_30px_-18px_#0f2c2099] ring-1 ring-ink/10 ${className}`} style={{ transform: `rotate(${tilt}deg)` }}>
      <span className="tape" style={{ top: -10, left: "calc(50% - 36px)", ["--tilt" as string]: `${tape}deg` }} />
      <div className="relative aspect-[4/5] overflow-hidden bg-subtle">
        <Photo src={src} alt="" />
      </div>
      <figcaption className="px-0.5 pt-1 font-hand text-[12.5px] leading-tight text-ink sm:text-[17px]">{caption}</figcaption>
    </figure>
  );
}

function SectionHead({ title, sub, dark = false }: { title: ReactNode; sub: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-6 grid gap-2.5 sm:mb-12 sm:gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
      <h2 className={`max-w-3xl text-balance font-serif text-[25px] leading-[1.1] tracking-[-0.01em] sm:text-[48px] ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      <p className={`max-w-lg text-[13.5px] leading-relaxed sm:text-[17px] lg:pb-1 ${dark ? "text-white/70" : "text-muted"}`}>{sub}</p>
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

const ASKED = [
  { name: "Bu Rina", meta: "0,4 km · balas ±5 mnt", reply: "Bisa besok 09.00", price: "Rp7.000/kg", state: "best" },
  { name: "Laundry Kilat", meta: "0,9 km · balas ±10 mnt", reply: "Hari ini 16.00", price: "Rp7.500/kg", state: "in" },
  { name: "Mas Dodi", meta: "1,2 km", reply: "Menunggu balasan", price: null, state: "wait" },
] as const;

const FAQ = [
  { q: "Apakah Oper hanya untuk mahasiswa?", a: "Tidak. Warga, usaha kecil, dan mahasiswa memakai akun, alur, dan aturan yang sama. Oper tidak menanyakan status atau institusi." },
  { q: "Bagaimana pembayarannya?", a: "Bayar langsung ke penyedia (tunai atau transfer), lalu tandai sudah bayar di chat supaya tercatat. Opsi bayar lewat Oper dengan dana ditahan sampai kamu konfirmasi selesai masih berupa simulasi di prototipe ini." },
  { q: "Bagaimana saya tahu penyedia bisa dipercaya?", a: "Lihat tanda nomor terverifikasi, jumlah pekerjaan selesai, persentase yang merekomendasikan, dan waktu balas. Semua dari rekam jejak di Oper, bukan klaim sendiri." },
  { q: "Apakah AI bisa mengarang tarif?", a: "Jawaban AI hanya memakai data jasa yang ada dan selalu menyebut sumbernya. Angka yang tidak ada di data disaring dan diganti \"tidak disebut, tanyakan lewat chat\"." },
  { q: "Apakah nomor HP saya terlihat orang lain?", a: "Tidak perlu membagikan nomor. Semua percakapan di chat Oper. Kontak di teks yang kamu tempel disamarkan sebelum diproses AI." },
  { q: "Saya punya keahlian, bagaimana mulai menawarkan jasa?", a: "Pilih \"Tawarkan jasa\", ceritakan jasamu dengan bahasa sendiri. AI menyiapkan profil berisi paket, tarif, area, dan jadwal untuk kamu periksa." },
];



const HERO_DOTS: { x: number; y: number; kind: "p" | "s"; ping?: boolean; label?: string }[] = [
  { x: 18, y: 14, kind: "p", ping: true, label: "Bu Rina · laundry" },
  { x: 62, y: 8, kind: "s" },
  { x: 80, y: 30, kind: "p" },
  { x: 40, y: 36, kind: "s", ping: true, label: "Dimas cari tukang" },
  { x: 8, y: 52, kind: "s" },
  { x: 70, y: 58, kind: "p" },
  { x: 30, y: 70, kind: "p", ping: true },
  { x: 88, y: 76, kind: "s" },
];

const NOTES = [
  { text: "angkut lemari sabtu pagi, sekeloa ke cisitu. fee 100rb", meta: "3 penyedia menawarkan", tape: "3deg", pos: "-left-36 bottom-[9%] w-[200px] -rotate-[5deg]" },
  { text: "les kalkulus 2x seminggu, dekat ganesha", meta: "2 penawaran baru", tape: "-4deg", pos: "-right-28 top-[56%] w-[176px] rotate-[5deg] min-[1400px]:-right-36" },
];

export default function Landing() {
  return (
    <div className="lp bg-kertas text-ink">
      <a href="#konten" className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke konten
      </a>
      <AnnouncementBar />
      <LandingHeader />
      <main id="konten">
        <section className="relative overflow-hidden">
          <LandingMap decor />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-40 bg-gradient-to-b from-transparent to-kertas" />
          <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,#f5f6f2_0%,#f5f6f2f0_45%,#f5f6f2b3_100%)] lg:bg-[linear-gradient(90deg,#f5f6f2_0%,#f5f6f2f0_36%,#f5f6f266_56%,#f5f6f20d_100%)]" />
          <div className={`${container} relative z-[2] grid gap-9 pb-12 pt-8 sm:gap-12 sm:pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:pb-20 lg:pt-20`}>
            <div className="lp-enter">
              <h1 className="max-w-[620px] text-balance font-serif text-[34px] leading-[1.05] tracking-[-0.015em] sm:text-[62px] lg:text-[74px]">Butuh bantuan dekat sini? Oper aja.</h1>
              <p className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-muted sm:mt-5 sm:text-[18px]">Laundry, angkut, servis, les, dan tukang dari tetangga sekitarmu. Tarif, jadwal, dan hasil kerjanya kelihatan sebelum kamu chat.</p>
              <div className="mt-5 max-w-[560px] sm:mt-8">
                <HeroSearch />
              </div>
              <p className="mt-4 text-[13px] text-muted sm:mt-6 sm:text-[14px]">
                Tidak ketemu?{" "}
                <Link href="/masuk?mode=demo&next=%2Fneed%2Fnew" className="font-semibold text-moss underline-offset-4 hover:underline">
                  Posting kebutuhanmu
                </Link>
                , biar penyedia yang datang.
              </p>
              <p className="mt-5 font-hand text-[19px] leading-none text-moss sm:mt-8 sm:text-[26px]">Dari tetangga, untuk tetangga.</p>
            </div>

            <div className="lp-enter relative mx-auto [animation-delay:120ms] lg:mr-10">
              <span aria-hidden className="absolute -right-14 -top-10 h-56 w-56 rounded-full bg-lime sm:h-72 sm:w-72" />
              <span aria-hidden className="absolute -bottom-2 -right-6 h-16 w-16 rounded-full bg-forest" />
              <div className="relative z-[1]">
                <DemoPhone />
              </div>
              {/* Titik orang di sekitar: penyedia (lime) dan warga yang sedang mencari (hijau) */}
              <div aria-hidden className="absolute -left-36 top-2 hidden h-[44%] w-36 lg:block 2xl:-left-52 2xl:w-48">
                {HERO_DOTS.map((d) => (
                  <span key={`${d.x}-${d.y}`} className={`hero-dot ${d.kind} ${d.ping ? "ping" : ""}`} style={{ left: `${d.x}%`, top: `${d.y}%` }}>
                    {d.label && <span className={`hero-dot-label ${d.kind}`}>{d.label}</span>}
                  </span>
                ))}
                <span className="hero-dot-legend">
                  <i className="p" /> penyedia <i className="s" /> warga mencari
                </span>
              </div>
              {NOTES.map((n) => (
                <div key={n.text} className={`sticky-note absolute z-0 hidden px-4 pb-3 pt-4 xl:block ${n.pos}`}>
                  <span className="tape" style={{ top: -10, left: "34%", ["--tilt" as string]: n.tape }} />
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-moss">
                    <Megaphone size={13} /> Butuh
                  </span>
                  <p className="mt-1 font-hand text-[17px] leading-[1.15]">{n.text}</p>
                  <p className="mt-1.5 text-[11.5px] text-muted">{n.meta}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="kategori-judul" className="py-9 sm:py-24">
          <div className={container}>
            <h2 id="kategori-judul" className="font-serif text-[21px] tracking-[-0.01em] sm:text-[30px]">
              Jasa yang dicari tetangga
            </h2>
            <ul className="-mx-5 mt-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
              {MAIN_CATEGORIES.map((c) => (
                <li key={c.code} className="w-[112px] shrink-0 snap-start sm:w-auto">
                  <Link href={`/masuk?mode=demo&next=${encodeURIComponent(`/search?cat=${c.code}`)}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden rounded-[16px] bg-subtle sm:rounded-[20px]">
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

        <section id="masalah" className="scroll-mt-24 border-t border-line bg-white py-9 sm:py-24">
          <div className={container}>
            <SectionHead title="Ada yang bisa bantu? Jawabannya tersebar." sub="Jasa sehari-hari di sekitar kita banyak, dari warga, usaha kecil, sampai mahasiswa. Yang sulit adalah menemukan, membandingkan, dan memercayainya." />
            <div className="grid gap-x-5 gap-y-5 pt-1 sm:gap-y-8 sm:pt-2 sm:grid-cols-2 xl:grid-cols-4">
              {PAIN.map((p, i) => (
                <article key={p.title} className="relative rounded-[18px] border border-line bg-kertas p-4 pt-5 sm:p-6 sm:pt-8" style={{ transform: `rotate(${[-1, 0.8, -0.6, 1.1][i]}deg)` }}>
                  <span className="tape" style={{ top: -9, left: "calc(50% - 36px)", ["--tilt" as string]: `${[3, -4, 2, -3][i]}deg` }} />
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center sm:h-11 sm:w-11 [&>svg]:h-[17px] [&>svg]:w-[17px] sm:[&>svg]:h-5 sm:[&>svg]:w-5 rounded-full bg-white text-moss">{p.icon}</span>
                    <span className="font-hand text-[14px] text-moss sm:text-[17px]">{p.who}</span>
                  </div>
                  <h3 className="mt-3 font-serif text-[17px] leading-snug sm:mt-5 sm:text-[21px]">{p.title}</h3>
                  <ul className="mt-2 space-y-1.5 text-[13px] sm:mt-3 sm:space-y-2 sm:text-[14px] leading-relaxed text-ink-soft">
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

        <section id="cara-kerja" className="scroll-mt-24 py-9 sm:py-24">
          <div className={container}>
            <SectionHead title="Dua pintu masuk, satu tempat ngobrol." sub="Cari sendiri kalau sudah tahu yang dibutuhkan. Posting kebutuhan kalau ingin penyedia yang datang. Keduanya bertemu di chat yang mencatat kesepakatan." />
            <FlowTabs tabs={FLOWS} />
          </div>
        </section>

        <section id="fitur" className="scroll-mt-24 pb-9 sm:pb-24">
          <div className={container}>
            <SectionHead title="Kesepakatan jelas, dari tanya sampai selesai." sub="Bukan sekadar daftar kontak. Setiap langkah punya bentuk yang sama untuk semua orang, jadi lebih sedikit salah paham." />
            <div className="relative grid gap-7 overflow-hidden rounded-[22px] bg-forest p-5 text-white sm:gap-10 sm:rounded-[28px] sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
              <StreetPattern tone="dark" />
              <span aria-hidden className="absolute -right-12 -top-12 h-28 w-28 rounded-full bg-lime/90 sm:-right-16 sm:-top-16 sm:h-56 sm:w-56" />
              <div className="relative">
                <h3 className="pr-10 font-serif text-[22px] leading-tight sm:pr-0 sm:text-[38px]">Chat yang mencatat, bukan japri yang hilang.</h3>
                <ul className="mt-4 space-y-2 text-[13.5px] text-white/80 sm:mt-6 sm:space-y-3 sm:text-[15px]">
                  {["Tulis kebutuhan dengan bahasa sendiri, dirapikan jadi kartu", "Penyedia membalas dengan tarif dan waktu yang jelas", "Bayar, kerjakan, selesai: setiap langkah tercatat di panel pekerjaan", "Konfirmasi dan ulasanmu masuk ke profil penyedia"].map((t) => (
                    <li key={t} className="flex gap-3">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" />
                      {t}
                    </li>
                  ))}
                </ul>
                <Link href="/masuk?mode=demo" className="ink-sticker mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-lime px-5 text-[14px] sm:min-h-12 sm:px-6 sm:text-[15px] font-semibold text-ink hover:bg-[#e0ea78]">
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
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-4 sm:gap-4 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <div key={f.title} className="h-full rounded-[16px] border border-line bg-white p-3.5 sm:rounded-[20px] sm:p-6">
                  <span className="grid h-9 w-9 place-items-center sm:h-11 sm:w-11 [&>svg]:h-[17px] [&>svg]:w-[17px] sm:[&>svg]:h-5 sm:[&>svg]:w-5 rounded-full bg-brand-soft text-moss">{f.icon}</span>
                  <h3 className="mt-2.5 font-serif text-[15px] leading-snug sm:mt-4 sm:text-[19px]">{f.title}</h3>
                  <p className="mt-1 text-[12px] leading-snug text-muted sm:mt-2 sm:text-[14px] sm:leading-relaxed">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="agen" className="scroll-mt-24 border-y border-line bg-white py-9 sm:py-24">
          <div className={container}>
            <SectionHead title="Biar Oper yang carikan. Tidak ketemu, biar penyedia yang datang." sub="Agen Cari menanyakan ke beberapa penyedia sekaligus dan mengumpulkan penawarannya. Kalau belum ada yang cocok, posting kebutuhanmu dan tunggu tawaran masuk." />
            <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="relative overflow-hidden rounded-[22px] border border-line bg-kertas p-5 sm:rounded-[28px] sm:p-8">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-moss">
                  <Sparkles size={16} /> Agen Cari
                </p>
                <h3 className="mt-2 font-serif text-[22px] leading-tight sm:text-[32px]">Tanya tiga penyedia sekaligus, bukan satu per satu.</h3>
                <div className="mt-5 grid gap-2.5 sm:mt-7">
                  <p className="ml-auto max-w-[85%] rounded-[16px] rounded-br-[6px] bg-forest px-4 py-2.5 text-[13.5px] text-white sm:text-[14.5px]">laundry antar jemput, max 8rb/kg, dekat Sekeloa</p>
                  <p className="max-w-[88%] rounded-[16px] rounded-bl-[6px] border border-line bg-white px-4 py-2.5 text-[13.5px] sm:text-[14.5px]">Ada 3 yang cocok. Sudah kutanyakan jadwal dan total biayanya:</p>
                  <ul className="grid gap-2" aria-label="Penyedia yang ditanyakan agen">
                    {ASKED.map((a, i) => (
                      <li key={a.name}>
                        <Reveal delay={150 + i * 220}>
                        <div className={`flex items-center gap-3 rounded-[14px] border bg-white px-3.5 py-2.5 ${a.state === "best" ? "border-moss shadow-[0_0_0_3px_color-mix(in_srgb,var(--moss)_14%,transparent)]" : "border-line"}`}>
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-[12px] font-bold text-brand-lo">{a.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                          <span className="min-w-0 flex-1">
                            <b className="block truncate text-[14px]">{a.name}</b>
                            <span className="block truncate text-[12px] text-muted">{a.meta}</span>
                          </span>
                          <span className="text-right">
                            {a.price ? <b className="block text-[14px] tabular-nums">{a.price}</b> : <span className="lp-typing" aria-hidden><i /><i /><i /></span>}
                            <span className="block text-[12px] text-muted">{a.reply}</span>
                          </span>
                        </div>
                        </Reveal>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="ink-sticker inline-flex min-h-10 items-center gap-1.5 rounded-full bg-lime px-4 text-[13.5px] font-semibold text-ink">
                      <Check size={15} /> Pilih Bu Rina
                    </span>
                    <span className="text-[12.5px] text-muted">Dua lainnya dibalas sopan otomatis.</span>
                  </div>
                </div>
                <ul className="mt-6 grid gap-2 border-t border-line pt-5 text-[13px] text-ink-soft sm:grid-cols-3 sm:gap-4 sm:text-[14px]">
                  {["Paham bahasa sehari-hari, slang harga, dan typo", "Penawaran dikumpulkan jadi tabel banding", "Tidak memesan apa pun tanpa kamu tekan tombolnya"].map((t) => (
                    <li key={t} className="flex gap-2.5">
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-moss" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative overflow-hidden rounded-[22px] bg-forest p-5 text-white sm:rounded-[28px] sm:p-8">
                <StreetPattern tone="dark" />
                <div className="relative">
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-lime">
                    <Megaphone size={16} /> Posting kebutuhan
                  </p>
                  <h3 className="mt-2 font-serif text-[22px] leading-tight sm:text-[32px]">Tidak ada di daftar? Tulis saja kebutuhanmu.</h3>
                  <div className="mt-5 space-y-3 text-ink sm:mt-7">
                    <div className="ticket -rotate-[1.2deg] p-4">
                      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-info">
                        <ClipboardList size={14} /> Kartu kebutuhan
                      </p>
                      <p className="mt-1 text-[15px] font-semibold">Jahit resleting jaket, hari ini</p>
                      <p className="text-[13px] text-muted">Cisitu · fee Rp30.000</p>
                    </div>
                    <Reveal delay={200}>
                      <p className="flex items-center gap-2 pl-1 text-[13px] text-white/80">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-60 motion-reduce:animate-none" />
                          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
                        </span>
                        Dikabarkan ke 4 penjahit di sekitar Cisitu
                      </p>
                    </Reveal>
                    <Reveal delay={450}>
                      <div className="ticket ml-auto w-[90%] rotate-[1.4deg] p-4">
                        <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-moss">
                          <HandCoins size={14} /> 2 penawaran masuk
                        </p>
                        <p className="mt-1 text-[14px]">
                          <b>Bu Yati</b> <span className="text-muted">· Rp25.000, jam 15.00</span>
                        </p>
                        <p className="text-[14px]">
                          <b>Jahit Ceu Nining</b> <span className="text-muted">· Rp30.000, jam 13.00</span>
                        </p>
                      </div>
                    </Reveal>
                  </div>
                  <ul className="mt-6 space-y-2 text-[13px] text-white/80 sm:text-[14px]">
                    {["Tulis bebas, dirapikan jadi kartu berisi waktu, lokasi, dan fee", "Muncul di papan Sekitar milik penyedia yang cocok", "Penawaran masuk lewat chat, kamu tinggal pilih"].map((t) => (
                      <li key={t} className="flex gap-2.5">
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-lime" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link href="/masuk?mode=demo" className="ink-sticker mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-lime px-5 text-[14px] font-semibold text-ink hover:bg-[#e0ea78]">
                    Coba posting <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="area" className="scroll-mt-24 py-9 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center`}>
            <div>
              <h2 className="text-balance font-serif text-[25px] leading-[1.1] tracking-[-0.01em] sm:text-[48px]">Mulai dari sekitar Ganesha dan Jatinangor.</h2>
              <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-muted sm:mt-4 sm:text-[17px]">Lokasi cukup di tingkat area. Area tetangga ikut tampil dengan label &quot;area sebelah&quot;, tanpa titik lokasi persis. Kategori dan area bisa dikonfigurasi untuk lingkungan lain.</p>
            </div>
            <ul className="flex flex-wrap gap-2.5" aria-label="Area pilot">
              {AREAS.map((a) => (
                <li key={a.code} className="street-sign">
                  {a.label}
                </li>
              ))}
            </ul>
            <div aria-hidden className="relative grid grid-cols-3 gap-3 pt-2 sm:gap-5 sm:pt-4 lg:col-span-2 lg:mx-auto lg:w-[60%] lg:gap-8">
              <Polaroid src={photoFor("laundry", 2, 400, 500)} caption="laundry kiloan, sekeloa" tilt={-3} tape={4} />
              <Polaroid src={photoFor("angkut", 1, 400, 500)} caption="pindahan ke cisitu" tilt={2} tape={-3} className="translate-y-4" />
              <Polaroid src={photoFor("les", 0, 400, 500)} caption="les kalkulus, dago" tilt={-1.5} tape={2} />
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 border-t border-line bg-white py-9 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h2 className="font-serif text-[25px] leading-[1.1] tracking-[-0.01em] sm:text-[48px]">Yang sering ditanyakan.</h2>
              <p className="mt-4 font-hand text-[21px] text-moss">masih bingung? coba demonya saja.</p>
            </div>
            <div className="flex flex-col gap-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-[18px] border border-line bg-kertas px-5 py-4 open:bg-white open:shadow-[0_10px_30px_-14px_#17211c26]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13.5px] font-semibold sm:text-[16px]">
                    {f.q}
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white text-[18px] leading-none transition-transform group-open:rotate-45 group-open:bg-moss group-open:text-white">
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-[13px] leading-relaxed text-muted sm:mt-3 sm:text-[15px]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Ajakan" className="py-8 sm:py-20">
          <div className={container}>
            <div className="relative overflow-hidden rounded-[28px] bg-forest text-white lg:min-h-[480px]">
              <StreetPattern tone="dark" />
              <span aria-hidden className="absolute -bottom-24 right-[6%] h-72 w-72 rounded-full bg-lime" />
              <span aria-hidden className="absolute right-[34%] top-10 hidden h-14 w-14 rounded-full bg-stone/80 sm:block" />
              <div aria-hidden className="absolute right-[5%] top-12 hidden w-[32%] max-w-[360px] lg:block">
                <Polaroid src={photoFor("bersih", 0, 500, 620)} caption="kamar beres sebelum UAS" tilt={4} tape={-4} className="ml-auto w-[66%]" />
                <Polaroid src={photoFor("servis", 1, 400, 500)} caption="laptop hidup lagi" tilt={-5} tape={3} className="-mt-28 w-[48%]" />
              </div>
              <div className="relative p-5 sm:p-12 lg:max-w-[58%] lg:p-14">
                <h2 className="text-balance font-serif text-[27px] leading-[1.08] tracking-[-0.01em] sm:text-[58px]">Kebutuhanmu, dioper ke tetangga yang bisa.</h2>
                <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-white/75 sm:mt-5 sm:text-[15px]">Masuk dengan akun demo dalam satu klik, atau daftar dan pilih apakah kamu ingin mencari atau menawarkan jasa.</p>
                <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-8 sm:gap-3">
                  <Link href="/masuk?mode=demo" className="ink-sticker inline-flex min-h-11 items-center gap-2 rounded-full bg-lime px-5 text-[14px] sm:min-h-12 sm:px-6 sm:text-[15px] font-semibold text-ink hover:bg-[#e0ea78]">
                    Coba demo <ArrowRight size={17} />
                  </Link>
                  <Link href="/masuk?mode=daftar" className="ink-sticker inline-flex min-h-11 items-center rounded-full bg-white px-5 text-[14px] sm:min-h-12 sm:px-6 sm:text-[15px] font-semibold text-ink">
                    Daftar gratis
                  </Link>
                </div>
                <div aria-hidden className="mt-7 grid grid-cols-2 gap-3 pr-8 lg:hidden">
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
          <div className="grid grid-cols-2 gap-x-6 gap-y-7 border-b border-white/10 py-9 sm:grid-cols-[1.4fr_1fr_1fr] sm:gap-10 sm:py-12">
            <div className="col-span-2 sm:col-span-1">
              <Logo size={28} light />
              <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/55 sm:mt-5 sm:text-[14px]">Direktori jasa lokal yang bisa dicari dan diajak ngobrol, plus papan kebutuhan dua arah. Untuk warga, usaha kecil, dan mahasiswa.</p>
            </div>
            <div>
              <p className="font-hand text-[19px] text-lime">Jelajah</p>
              <ul className="mt-2 space-y-1.5 text-[13px] text-white/65 sm:mt-3 sm:space-y-2.5 sm:text-[14px]">
                {[["#masalah", "Masalah"], ["#cara-kerja", "Cara kerja"], ["#fitur", "Fitur"], ["#agen", "Agen Cari"], ["#faq", "FAQ"]].map(([h, l]) => (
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
              <ul className="mt-2 space-y-1.5 text-[13px] text-white/65 sm:mt-3 sm:space-y-2.5 sm:text-[14px]">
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
