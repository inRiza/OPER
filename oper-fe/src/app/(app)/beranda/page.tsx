"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, MapPin, MessageSquareText } from "lucide-react";
import { AREAS, CATEGORIES, areaLabel, areaShort, isOpenAt, nearestArea, withNeighbors } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { RotatingPlaceholder } from "@/components/RotatingPlaceholder";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHead, Sheet, useMounted } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const { area, set, listedServices: allServices, role, needs, plans, user } = useStore();
  const interests = user?.interests ?? [];
  const pickupPref = user?.pickupPref ?? null;
  const todo = plans.filter((x) => !x.done).length;
  const [q, setQ] = useState("");
  const [pick, setPick] = useState(false);
  const reach = useMemo(() => withNeighbors([area]), [area]);
  const near = useMemo(() => allServices.filter((s) => s.areas.some((a) => reach.includes(a))), [allServices, reach]);
  const mounted = useMounted();
  const openNow = mounted ? near.filter((s) => isOpenAt(s.schedule) === true).slice(0, 8) : [];
  const fresh = [...near].sort((a, b) => a.createdDaysAgo - b.createdDaysAgo).slice(0, 4);
  const popular = [...near].sort((a, b) => provider(b.providerId).completed - provider(a.providerId).completed).slice(0, 4);
  // Dari pendaftaran: kategori yang sering dibutuhkan tampil duluan, jasa yang menjemput diutamakan kalau diminta.
  const cats = [...CATEGORIES].sort((a, b) => Number(interests.includes(b.code)) - Number(interests.includes(a.code)));
  const forYou = role === "requester" && interests.length ? near.filter((s) => interests.includes(s.category)).sort((a, b) => (pickupPref ? Number(b.pickup === true) - Number(a.pickup === true) : 0)).slice(0, 4) : [];
  const openNeeds = needs.filter((n) => n.status === "open" && n.areas.some((a) => reach.includes(a)));

  const go = (text: string) => text.trim() && router.push(`/search?q=${encodeURIComponent(text.trim())}`);

  return (
    <div className="page">
      <section className="home-hero2">
        <svg className="home-hero2-streets" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <path d="M-10 60 C 80 40, 160 90, 260 70 S 380 30, 420 50" />
          <path d="M-10 160 C 90 140, 200 190, 300 150 S 390 130, 420 140" />
          <path d="M120 -10 C 110 60, 150 120, 130 230" />
          <path d="M290 -10 C 300 80, 260 150, 280 230" />
          <path d="M-10 110 L 420 100" className="thin" />
          <path d="M210 -10 L 200 230" className="thin" />
        </svg>
        <span className="home-hero2-sun" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons3d/pin.webp" alt="" className="home-hero2-pin" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons3d/sparkles.webp" alt="" className="home-hero2-spark" aria-hidden />
        <div className="relative">
          <button className="home-hero2-area" onClick={() => setPick(true)} aria-label="Ganti area">
            <MapPin size={14} />
            {areaLabel(area)}
            <ChevronRight size={14} />
          </button>
          <h1 className="home-hero2-title">
            Butuh bantuan di sekitar <span className="whitespace-nowrap">{areaShort(area)}?</span>
          </h1>
          <p className="home-hero2-sub">
            {near.length} jasa dari tetangga sekitarmu. <span className="hand">dari tetangga, untuk tetangga.</span>
          </p>
          <form
            className="searchbar home-hero2-search mt-4"
            onSubmit={(e) => {
              e.preventDefault();
              go(q);
            }}
          >
            <MessageSquareText size={18} className="muted flex-none" />
            <span className="ph-wrap">
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Apa yang kamu butuhkan?" enterKeyHint="search" />
              <RotatingPlaceholder show={!q} />
            </span>
            <button className="send-btn send-btn-sm" aria-label="Cari" disabled={!q.trim()}>
              <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </section>

      <section className="section !mt-6">
        <div className="cat-grid stagger">
          {cats.map((c) => (
            <Link key={c.code} href={`/search?cat=${c.code}`} className="cat-tile">
              <span className="cat-ico cat-ico-3d">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/icons3d/${c.code}.webp`} alt="" width={34} height={34} loading="lazy" />
              </span>
              <span>{c.label.split(/[ /]/)[0]}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link href={role === "provider" ? "/feed" : "/need/new"} className="promo">
        <span className="promo-3d" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons3d/megaphone.webp" alt="" width={30} height={30} />
        </span>
        <span className="flex-1 min-w-0">
          <b className="row-title">{role === "provider" ? `${openNeeds.length} orang butuh bantuan di sekitarmu` : "Tidak ketemu yang pas?"}</b>
          <span className="row-sub">{role === "provider" ? "Lihat papan Sekitar dan tawarkan bantuan." : "Posting kebutuhan + fee, biar penyedia sekitar yang datang."}</span>
        </span>
        <ArrowRight size={18} className="muted" />
      </Link>

      {role === "requester" && (
        <Link href="/agenda" className="promo lg:!hidden">
          <span className="promo-3d" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons3d/calendar.webp" alt="" width={30} height={30} />
          </span>
          <span className="flex-1 min-w-0">
            <b className="row-title">{todo ? `${todo} rencana minggu ini` : "Rencanakan kebutuhan minggu ini"}</b>
            <span className="row-sub">Agenda: catat dulu, cari penyedianya saat waktunya dekat.</span>
          </span>
          <ArrowRight size={18} className="muted" />
        </Link>
      )}

      {forYou.length > 0 && (
        <section className="section">
          <SectionHead title="Sesuai kebutuhanmu" sub={pickupPref ? "Dari pilihanmu saat daftar · yang bisa menjemput duluan" : "Dari pilihanmu saat daftar"}>
            <Link href="/me#kebutuhan" className="link">
              Ubah <ChevronRight size={14} />
            </Link>
          </SectionHead>
          <div className="list card-grid">
            {forYou.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      {openNow.length > 0 && (
        <section className="section">
          <SectionHead title="Buka sekarang" sub="Bisa dihubungi saat ini">
            <Link href="/search?open=1" className="link">
              Semua <ChevronRight size={14} />
            </Link>
          </SectionHead>
          <div className="h-scroll">
            {openNow.map((s) => (
              <ServiceCard key={s.id} s={s} compact />
            ))}
          </div>
        </section>
      )}

      <section className="section">
          <SectionHead title="Sering dipakai tetangga" sub="Rekam jejak pekerjaan selesai terbanyak" />
          <div className="list card-grid">
            {popular.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
        <section className="section">
          <SectionHead title="Baru di sekitarmu" sub="Penyedia yang baru bergabung" />
          <div className="list card-grid">
            {fresh.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      

      <Sheet open={pick} onClose={() => setPick(false)} label="Pilih area" title={<b className="sheet-title">Area saya</b>}>
        <div className="sheet-body">
          <p className="text-sm muted mb-4">Lokasi cukup di tingkat area. Koordinat tidak disimpan.</p>
          <button
            className="btn btn-block mb-3"
            onClick={() => {
              if (!navigator.geolocation) return;
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const best = nearestArea({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                  set("area", best);
                  setPick(false);
                },
                () => setPick(false),
              );
            }}
          >
            <MapPin size={16} /> Pakai lokasi saat ini
          </button>
          <div className="grid grid-cols-2 gap-2">
            {AREAS.map((a) => (
              <button
                key={a.code}
                className={`chip !justify-start ${a.code === area ? "on" : ""}`}
                onClick={() => {
                  set("area", a.code);
                  setPick(false);
                }}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </Sheet>
    </div>
  );
}
