"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, ChevronRight, MapPin, Megaphone, MessageSquareText } from "lucide-react";
import { AREAS, CATEGORIES, areaLabel, areaShort, isOpenAt, nearestArea, withNeighbors } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { RotatingPlaceholder } from "@/components/RotatingPlaceholder";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHead, Sheet, useMounted } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Home() {
  const router = useRouter();
  const { area, set, listedServices: allServices, role, needs, plans } = useStore();
  const todo = plans.filter((x) => !x.done).length;
  const [q, setQ] = useState("");
  const [pick, setPick] = useState(false);
  const reach = useMemo(() => withNeighbors([area]), [area]);
  const near = useMemo(() => allServices.filter((s) => s.areas.some((a) => reach.includes(a))), [allServices, reach]);
  const mounted = useMounted();
  const openNow = mounted ? near.filter((s) => isOpenAt(s.schedule) === true).slice(0, 8) : [];
  const fresh = [...near].sort((a, b) => a.createdDaysAgo - b.createdDaysAgo).slice(0, 4);
  const popular = [...near].sort((a, b) => provider(b.providerId).completed - provider(a.providerId).completed).slice(0, 4);
  const openNeeds = needs.filter((n) => n.status === "open" && n.areas.some((a) => reach.includes(a)));
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.code, near.filter((s) => s.category === c.code).length]));

  const go = (text: string) => text.trim() && router.push(`/search?q=${encodeURIComponent(text.trim())}`);

  return (
    <div className="page">
      <section className="hero home-hero">
        <button className="chip chip-sm" onClick={() => setPick(true)} aria-label="Ganti area">
          <MapPin size={14} />
          {areaLabel(area)}
          <ChevronRight size={14} className="muted" />
        </button>
        <h1 className="hero-line mt-4">Butuh bantuan di sekitar &ldquo;{areaShort(area)}&rdquo;?</h1>
        <p className="muted text-md mt-3">
          {near.length} jasa dari warga, usaha kecil, dan mahasiswa di area ini dan sekitarnya.
        </p>
        <form
          className="searchbar mt-4"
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
      </section>

      <section className="section !mt-6">
        <div className="cat-grid stagger">
          {CATEGORIES.map((c) => (
            <Link key={c.code} href={`/search?cat=${c.code}`} className="cat-tile">
              <span className="cat-ico">
                <CatIcon code={c.code} size={20} />
              </span>
              <span>{c.label.split(/[ /]/)[0]}</span>
              <span className="cat-sub">{counts[c.code] ? `${counts[c.code]} jasa` : "Belum ada"}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link href={role === "provider" ? "/feed" : "/need/new"} className="promo">
        <span className="row-ico !w-10 !h-10">
          <Megaphone size={18} />
        </span>
        <span className="flex-1 min-w-0">
          <b className="row-title">{role === "provider" ? `${openNeeds.length} orang butuh bantuan di sekitarmu` : "Tidak ketemu yang pas?"}</b>
          <span className="row-sub">{role === "provider" ? "Lihat papan Sekitar dan tawarkan bantuan." : "Posting kebutuhan + fee, biar penyedia sekitar yang datang."}</span>
        </span>
        <ArrowRight size={18} className="muted" />
      </Link>

      {role === "requester" && (
        <Link href="/agenda" className="promo lg:!hidden">
          <span className="row-ico !w-10 !h-10">
            <CalendarDays size={18} />
          </span>
          <span className="flex-1 min-w-0">
            <b className="row-title">{todo ? `${todo} rencana minggu ini` : "Rencanakan kebutuhan minggu ini"}</b>
            <span className="row-sub">Agenda: catat dulu, cari penyedianya saat waktunya dekat.</span>
          </span>
          <ArrowRight size={18} className="muted" />
        </Link>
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
