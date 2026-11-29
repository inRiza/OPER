"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronRight, MapPin, Megaphone, Search, Sparkles } from "lucide-react";
import { AREAS, CATEGORIES, areaLabel, isOpenAt, withNeighbors, type AreaCode } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHead, Sheet } from "@/components/ui";
import { useStore } from "@/lib/store";

const PROMPTS = ["laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", "servis laptop panas", "tebengan ke jatinangor jumat", "print jilid dekat ganesha"];

export default function Home() {
  const router = useRouter();
  const { area, set, allServices, role, needs } = useStore();
  const [q, setQ] = useState("");
  const [pick, setPick] = useState(false);
  const reach = useMemo(() => withNeighbors([area]), [area]);
  const near = useMemo(() => allServices.filter((s) => s.areas.some((a) => reach.includes(a))), [allServices, reach]);
  const openNow = near.filter((s) => isOpenAt(s.schedule) === true).slice(0, 8);
  const fresh = [...near].sort((a, b) => a.createdDaysAgo - b.createdDaysAgo).slice(0, 4);
  const popular = [...near].sort((a, b) => provider(b.providerId).completed - provider(a.providerId).completed).slice(0, 4);
  const openNeeds = needs.filter((n) => n.status === "open" && n.areas.some((a) => reach.includes(a)));
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.code, near.filter((s) => s.category === c.code).length]));

  const go = (text: string) => text.trim() && router.push(`/search?q=${encodeURIComponent(text.trim())}`);

  return (
    <div className="page">
      <section className="hero">
        <button className="chip !min-h-[34px] !text-[12.5px]" onClick={() => setPick(true)} aria-label="Ganti area">
          <MapPin size={14} className="text-[var(--brand)]" />
          {areaLabel(area)}
          <ChevronRight size={14} className="muted" />
        </button>
        <h1 className="hero-title mt-3">
          Butuh bantuan
          <br />
          <em>di sekitar {areaLabel(area).split("/")[0]}?</em>
        </h1>
        <p className="muted text-[14px] mt-2">
          {near.length} jasa dari warga, usaha kecil, dan mahasiswa di area ini dan sekitarnya.
        </p>
        <form
          className="searchbar mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            go(q);
          }}
        >
          <Search size={19} className="muted flex-none" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik bebas: laundry antar jemput di bawah 8rb/kg" aria-label="Cari jasa" enterKeyHint="search" />
          <button className="send-btn !w-[42px] !h-[42px] !rounded-[13px]" aria-label="Cari" disabled={!q.trim()}>
            <ArrowRight size={18} />
          </button>
        </form>
        <div className="chips mt-3">
          {PROMPTS.map((p) => (
            <button key={p} className="chip !min-h-[34px] !text-[12.5px]" onClick={() => go(p)}>
              <Sparkles size={12} className="text-[var(--violet)]" />
              {p}
            </button>
          ))}
        </div>
      </section>

      <section className="section !mt-2">
        <div className="cat-grid stagger">
          {CATEGORIES.map((c) => (
            <Link key={c.code} href={`/search?cat=${c.code}`} className="cat-tile">
              <span className="cat-ico">
                <CatIcon code={c.code} size={22} />
                {counts[c.code] > 0 && <span className="cat-count">{counts[c.code]}</span>}
              </span>
              {c.label.split(" ")[0].replace("/", "")}
            </Link>
          ))}
        </div>
      </section>

      <Link href={role === "provider" ? "/feed" : "/need/new"} className="card pad mt-6 flex items-center gap-3 !rounded-[20px]" style={{ background: "linear-gradient(120deg, var(--brand-soft), var(--surface) 70%)" }}>
        <span className="row-ico !w-11 !h-11 !rounded-[14px]">
          <Megaphone size={20} />
        </span>
        <span className="flex-1 min-w-0">
          <b className="block text-[14.5px]">{role === "provider" ? `${openNeeds.length} orang butuh bantuan di sekitarmu` : "Tidak ketemu yang pas?"}</b>
          <span className="text-[12.5px] muted">{role === "provider" ? "Lihat papan Sekitar dan tawarkan bantuan." : "Posting kebutuhan + fee, biar penyedia sekitar yang datang."}</span>
        </span>
        <ArrowRight size={18} className="text-[var(--brand)]" />
      </Link>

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

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
        <section className="section">
          <SectionHead title="Sering dipakai tetangga" sub="Rekam jejak pekerjaan selesai terbanyak" />
          <div className="list stagger">
            {popular.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
        <section className="section">
          <SectionHead title="Baru di sekitarmu" sub="Penyedia yang baru bergabung" />
          <div className="list stagger">
            {fresh.map((s) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      </div>

      <Sheet open={pick} onClose={() => setPick(false)} label="Pilih area" title={<b className="text-[17px]">Area saya</b>}>
        <div className="px-5 pb-5 overflow-y-auto">
          <p className="text-[13px] muted mb-3">Lokasi cukup di tingkat area. Koordinat tidak disimpan.</p>
          <button
            className="btn btn-block mb-3"
            onClick={() => {
              if (!navigator.geolocation) return;
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  const pts: [AreaCode, number, number][] = [["ganesha", -6.8915, 107.6107], ["dago", -6.8853, 107.6135], ["cisitu", -6.8786, 107.6118], ["sekeloa", -6.8826, 107.6195], ["tubagus", -6.8823, 107.6235], ["pelesiran", -6.8955, 107.6066], ["cigadung", -6.8707, 107.6232], ["jatinangor", -6.9285, 107.7726]];
                  const best = pts.sort((a, b) => Math.hypot(a[1] - pos.coords.latitude, a[2] - pos.coords.longitude) - Math.hypot(b[1] - pos.coords.latitude, b[2] - pos.coords.longitude))[0][0];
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
                className={`chip !justify-start !rounded-2xl ${a.code === area ? "on" : ""}`}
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
