import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BadgeCheck, CheckCircle2, ClipboardList, HandCoins, Map as MapIcon, Megaphone, MessageCircle, MessagesSquare, Scale, Search, SearchX, ShieldCheck, Store, UserRound, Users } from "lucide-react";
import { AREAS, CATEGORIES } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { Blueprint } from "@/components/landing/Blueprint";
import { HeroPhone } from "@/components/landing/HeroPhone";
import { AnnouncementBar, FlowTabs, Hl, LandingHeader, Reveal } from "@/components/landing/Interactive";

const container = "mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12";

function SectionHead({ eyebrow, title, sub, dark = false }: { eyebrow: string; title: ReactNode; sub: ReactNode; dark?: boolean }) {
  return (
    <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.8fr)] lg:items-end lg:gap-16">
      <div>
        <p className={`font-mono text-[11px] uppercase tracking-[0.15em] ${dark ? "text-lime/70" : "text-muted"}`}>{eyebrow}</p>
        <h2 className={`mt-5 max-w-3xl text-balance text-[34px] font-semibold leading-[1.08] tracking-[-0.04em] sm:text-[46px] lg:text-[52px] ${dark ? "text-white" : "text-ink"}`}>{title}</h2>
      </div>
      <p className={`max-w-lg text-[15px] leading-relaxed sm:text-[17px] lg:pb-1 ${dark ? "text-white/65" : "text-muted"}`}>{sub}</p>
    </div>
  );
}

const PROBLEMS = [
  { label: "Tersebar", text: "Info jasa ada di grup WA, story, dan X. Harus cek banyak tempat." },
  { label: "Sulit dibandingkan", text: "Tarif dan jadwal ditulis bebas, atau tidak ditulis sama sekali." },
  { label: "Sulit dipercaya", text: "Tidak ada tanda siapa yang pernah menyelesaikan pekerjaan dengan baik." },
  { label: "Tercecer", text: "Kesepakatan ada di japri, tanpa catatan sampai pekerjaan selesai." },
];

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

export default function Landing() {
  return (
    <div className="lp bg-white text-ink">
      <a href="#konten" className="sr-only z-50 rounded bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Langsung ke konten
      </a>
      <AnnouncementBar />
      <LandingHeader />
      <main id="konten">
        <section className="relative -mt-[4.5rem] flex min-h-[min(900px,100svh)] flex-col overflow-hidden bg-hero pt-[4.5rem] text-white">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(900px_520px_at_85%_20%,rgba(4,138,36,0.45),transparent_65%),radial-gradient(700px_400px_at_10%_90%,rgba(173,240,126,0.10),transparent_70%)]" />
          <Blueprint className="opacity-80 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />
          <div className={`${container} relative z-10 grid flex-1 items-center gap-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16`}>
            <div className="lp-enter min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">Jasa sehari-hari di sekitarmu</p>
              <h1 className="mt-6 max-w-[720px] text-balance text-[42px] font-semibold leading-[1.04] tracking-[-0.035em] sm:text-[60px] lg:text-[68px]">
                Butuh bantuan dekat sini? <Hl>Oper</Hl> aja.
              </h1>
              <p className="mt-7 max-w-[580px] text-[16px] leading-relaxed text-white/75 sm:text-[18px]">Temukan laundry, angkut, jastip, servis, dan tukang di sekitarmu. Bandingkan tarif dan rekam jejaknya, lalu chat langsung. Tidak ketemu? Posting kebutuhan, biar penyedia yang datang.</p>
              <ul className="mt-9 grid max-w-[620px] gap-px overflow-hidden rounded-[10px] border border-white/15 bg-white/15 sm:grid-cols-2">
                {PROBLEMS.map((p) => (
                  <li key={p.label} className="bg-hero/85 px-4 py-3.5 backdrop-blur-[2px]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-lime/70">{p.label}</p>
                    <p className="mt-1.5 text-[14px] leading-snug text-white/85">{p.text}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/masuk?mode=demo" className="group inline-flex min-h-12 items-center gap-3 rounded-md bg-lime px-6 text-[14.5px] font-semibold text-hero transition-colors hover:bg-white">
                  Coba sekarang <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
                <a href="#cara-kerja" className="inline-flex min-h-12 items-center rounded-md border border-white/35 px-6 text-[14.5px] font-medium text-white transition-colors hover:border-white hover:bg-white/10">
                  Lihat cara kerja
                </a>
              </div>
            </div>
            <div className="lp-enter min-w-0 [animation-delay:150ms]">
              <HeroPhone />
            </div>
          </div>
          <div className="relative z-10 border-t border-white/15 bg-hero/60 backdrop-blur-[2px]">
            <div className={`${container} flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5`}>
              <p className="text-[13px] text-white/60">Untuk jasa yang biasanya dicari lewat grup WA.</p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] font-medium tracking-tight text-white/85">
                {["Laundry", "Angkut", "Jastip", "Servis", "Tukang", "Les", "Print"].map((c, i) => (
                  <span key={c} className="inline-flex items-center gap-5">
                    {i > 0 && (
                      <span className="text-white/25" aria-hidden>
                        /
                      </span>
                    )}
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="masalah" className="scroll-mt-24 py-16 sm:py-24">
          <div className={container}>
            <SectionHead eyebrow="01 / Masalahnya" title={<>Ada yang bisa bantu?<br />Jawabannya tersebar.</>} sub="Jasa sehari-hari di sekitar kita banyak, dari warga, usaha kecil, sampai mahasiswa. Yang sulit adalah menemukan, membandingkan, dan memercayainya." />
            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
              {PAIN.map((p, i) => (
                <Reveal key={p.title} delay={i * 80} className="border-t-2 border-ink pt-5">
                  <span className="text-brand">{p.icon}</span>
                  <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">{p.who}</p>
                  <h3 className="mt-1.5 text-[19px] font-semibold leading-snug tracking-tight">{p.title}</h3>
                  <ul className="mt-3 space-y-2 text-[14.5px] leading-relaxed text-muted">
                    {p.points.map((x) => (
                      <li key={x} className="flex gap-2.5">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-2" />
                        {x}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="scroll-mt-24 bg-subtle py-16 sm:py-24">
          <div className={container}>
            <SectionHead eyebrow="02 / Cara kerja" title={<>Dua pintu masuk,<br />satu tempat ngobrol.</>} sub="Cari sendiri kalau sudah tahu yang dibutuhkan. Posting kebutuhan kalau ingin penyedia yang datang. Keduanya bertemu di chat yang mencatat kesepakatan." />
            <FlowTabs tabs={FLOWS} />
          </div>
        </section>

        <section id="fitur" className="scroll-mt-24 py-16 sm:py-24">
          <div className={container}>
            <SectionHead eyebrow="03 / Fitur" title={<>Kesepakatan jelas,<br />dari tanya sampai selesai.</>} sub="Bukan sekadar daftar kontak. Setiap langkah punya bentuk yang sama untuk semua orang, jadi lebih sedikit salah paham." />
            <Reveal>
              <div className="relative grid gap-10 overflow-hidden rounded-[24px] bg-hero p-7 text-white sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-12">
                <Blueprint className="opacity-50" />
                <div className="relative">
                  <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-lime/70">Kartu kebutuhan & penawaran</p>
                  <h3 className="mt-4 text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">Chat yang mencatat, bukan japri yang hilang.</h3>
                  <ul className="mt-6 space-y-3 text-[15px] text-white/80">
                    {["Tulis kebutuhan dengan bahasa sendiri, dirapikan jadi kartu", "Penyedia membalas dengan tarif dan waktu yang jelas", "Terima, lalu status pekerjaan tercatat sampai selesai", "Konfirmasi selesai menambah rekam jejak penyedia"].map((t) => (
                      <li key={t} className="flex gap-3">
                        <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime" />
                        {t}
                      </li>
                    ))}
                  </ul>
                  <Link href="/masuk?mode=demo" className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-md bg-lime px-5 text-[14px] font-semibold text-hero hover:bg-white">
                    Coba alurnya <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
                <div className="relative mx-auto w-full max-w-[360px] rotate-[1.2deg] space-y-3 rounded-[18px] bg-[#f6f6f6] p-4 text-ink shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)]">
                  <div className="flex items-center gap-2 border-b border-line pb-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-[12px] font-semibold text-white">PA</span>
                    <div>
                      <p className="text-[13.5px] font-semibold">Pak Asep</p>
                      <p className="text-[11px] text-muted">31 pekerjaan selesai · balas ±12 mnt</p>
                    </div>
                  </div>
                  <div className="ml-auto w-[88%] rounded-lg border border-line bg-white p-3">
                    <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-info">
                      <ClipboardList size={11} /> Kartu kebutuhan
                    </p>
                    <p className="mt-1.5 text-[13px] font-medium">Angkut lemari, Sekeloa – Cisitu</p>
                    <p className="text-[11.5px] text-muted">Sabtu 08.00 · budget Rp100.000</p>
                  </div>
                  <div className="w-[88%] rounded-lg border border-line bg-white p-3">
                    <p className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-brand">
                      <HandCoins size={11} /> Kartu penawaran
                    </p>
                    <p className="mt-1 text-[22px] font-semibold tracking-tight">Rp120.000</p>
                    <p className="text-[11.5px] text-muted">Sabtu 08.30 · termasuk 1 helper</p>
                    <div className="mt-2.5 flex gap-1.5">
                      <span className="rounded-md border border-line px-2.5 py-1 text-[11px]">Tolak</span>
                      <span className="rounded-md bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">Terima</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-brand-soft px-3 py-2 text-[11.5px] text-brand-lo">
                    <CheckCircle2 size={13} /> Disepakati · Dikerjakan · Selesai
                  </div>
                </div>
              </div>
            </Reveal>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={i * 80}>
                  <div className="group h-full rounded-[18px] border border-line bg-white p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgba(7,21,13,0.3)]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-white">{f.icon}</span>
                    <h3 className="mt-5 text-[17px] font-semibold tracking-tight">{f.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{f.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="kepercayaan" className="scroll-mt-24 bg-hero py-16 text-white sm:py-24">
          <div className={container}>
            <SectionHead dark eyebrow="04 / Kepercayaan" title={<>Satu aturan untuk semua.<br />Tanpa KTP.</>} sub="Kepercayaan dibangun dari hal yang bisa dibuktikan: nomor terverifikasi, pekerjaan selesai, dan konfirmasi pelanggan. Status atau institusi tidak dipakai." />
            <div className="grid gap-px overflow-hidden rounded-[14px] border border-white/15 bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map((t, i) => (
                <Reveal key={t.tier} delay={i * 80} className="h-full">
                  <div className="h-full bg-hero p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-lime/40 text-lime">{t.icon}</span>
                      <span className="font-mono text-[11px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <h3 className="mt-5 text-[18px] font-semibold">{t.tier}</h3>
                    <p className="mt-1.5 text-[14px] leading-relaxed text-white/65">{t.can}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 grid gap-4 text-[14.5px] text-white/75 sm:grid-cols-3">
              {["Tidak mengumpulkan KTP, status, institusi, atau lokasi real-time", "Isi chat tidak dikirim ke AI; kontak disamarkan sebelum diproses", "Mengikuti prinsip UU No. 27/2022 tentang Pelindungan Data Pribadi"].map((t) => (
                <p key={t} className="flex gap-3">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-lime" />
                  {t}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section id="area" className="scroll-mt-24 py-16 sm:py-24">
          <div className={container}>
            <SectionHead eyebrow="05 / Pilot" title={<>Mulai dari sekitar<br />Ganesha dan Jatinangor.</>} sub="Kategori dan area bisa dikonfigurasi, jadi pola yang sama bisa dipakai di lingkungan lain." />
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <Reveal>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {CATEGORIES.map((c) => (
                    <div key={c.code} className="flex flex-col items-start gap-3 rounded-[14px] border border-line p-4 transition-colors hover:border-brand hover:bg-brand-soft">
                      <span className="text-brand">
                        <CatIcon code={c.code} size={22} />
                      </span>
                      <span className="text-[13.5px] font-medium leading-tight">{c.label}</span>
                    </div>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={120}>
                <div className="rounded-[14px] border border-line bg-subtle p-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Area pilot</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {AREAS.map((a) => (
                      <span key={a.code} className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1.5 text-[13.5px]">
                        {a.label}
                      </span>
                    ))}
                  </div>
                  <p className="mt-5 text-[14px] leading-relaxed text-muted">Lokasi cukup di tingkat area. Area tetangga ikut tampil dengan label &quot;area sebelah&quot;, tanpa titik lokasi persis.</p>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 bg-subtle py-16 sm:py-24">
          <div className={`${container} grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]`}>
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-muted">06 / Pertanyaan</p>
              <h2 className="mt-5 text-[36px] font-semibold leading-[1.1] tracking-[-0.04em] sm:text-[44px]">
                Yang sering
                <br />
                ditanyakan.
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-[12px] border border-line bg-white px-5 py-4 transition-shadow open:shadow-[0_12px_30px_-16px_rgba(7,21,13,0.25)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold">
                    {f.q}
                    <span aria-hidden className="text-[22px] leading-none text-muted transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-label="Ajakan" className="relative overflow-hidden bg-hero text-white">
          <Blueprint className="opacity-60" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(800px_400px_at_90%_50%,rgba(4,138,36,0.45),transparent_70%)]" />
          <div className={`${container} relative grid items-center gap-9 py-16 sm:py-24 lg:grid-cols-[1.3fr_0.7fr]`}>
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/45">Dari butuh sampai beres</p>
              <h2 className="mt-5 text-[38px] font-semibold leading-[1.08] tracking-[-0.04em] sm:text-[52px]">
                Kebutuhanmu, <Hl>dioper</Hl>
                <br />
                ke tetangga yang bisa.
              </h2>
            </div>
            <div>
              <p className="max-w-sm text-[15px] leading-relaxed text-white/65">Masuk dengan akun demo dalam satu klik, atau daftar dan pilih apakah kamu ingin mencari atau menawarkan jasa.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/masuk?mode=demo" className="group inline-flex min-h-12 items-center gap-3 rounded-md bg-lime px-6 text-[14px] font-semibold text-hero hover:bg-white">
                  Coba demo <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link href="/masuk?mode=daftar" className="inline-flex min-h-12 items-center rounded-md border border-white/35 px-6 text-[14px] font-medium hover:border-white hover:bg-white/10">
                  Daftar gratis
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="overflow-hidden bg-hero-deep text-white">
        <div className={container}>
          <div className="grid gap-10 border-b border-white/10 py-12 sm:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo size={30} light />
              <p className="mt-5 max-w-sm text-[13.5px] leading-relaxed text-white/50">Direktori jasa lokal yang bisa dicari dan diajak ngobrol, plus papan kebutuhan dua arah. Untuk warga, usaha kecil, dan mahasiswa.</p>
            </div>
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-lime/60">Jelajah</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/70">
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
              <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-lime/60">Aplikasi</p>
              <ul className="mt-4 space-y-2.5 text-[14px] text-white/70">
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
          <div aria-hidden className="select-none pb-1 pt-6 text-[clamp(80px,22vw,300px)] font-semibold leading-[0.86] tracking-[-0.07em] text-[#d6f5bf]">
            oper
          </div>
          <p className="py-6 text-[11px] leading-relaxed text-white/35">© 2026 Tim Gedagedigedagedahack · Prototipe STACK 2026 (GDGoC ITB), Case 2. Data penyedia adalah simulasi.</p>
        </div>
      </footer>
    </div>
  );
}
