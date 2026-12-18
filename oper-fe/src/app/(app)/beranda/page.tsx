"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronRight, House, LoaderCircle, LocateFixed, MapPin, MessageSquareText, Navigation } from "lucide-react";
import { MAIN_CATEGORIES, areaLabel, areaOf, areaShort, distanceKm, inBounds, isOpenAt, serviceLocation, withNeighbors, type AreaCode, type LatLng } from "@oper/be/domain";
import { reverseName } from "@/lib/geo";
import { LocationPicker } from "@/components/LocationPicker";
import { AgentInboxPromo } from "@/components/AgentInbox";
import { NeedPosts } from "@/components/NeedPosts";
import { provider } from "@oper/be/seed";
import { RotatingPlaceholder } from "@/components/RotatingPlaceholder";
import { ServiceCard } from "@/components/ServiceCard";
import { SectionHead, Sheet, useMounted } from "@/components/ui";
import { planStatus, useStore } from "@/lib/store";

export default function Home() {
  const { role } = useStore();
  return role === "provider" ? <ProviderHome /> : <RequesterHome />;
}

function HeroStreets() {
  return (
    <>
      <svg className="home-hero2-streets" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <path d="M-10 60 C 80 40, 160 90, 260 70 S 380 30, 420 50" />
        <path d="M-10 160 C 90 140, 200 190, 300 150 S 390 130, 420 140" />
        <path d="M120 -10 C 110 60, 150 120, 130 230" />
        <path d="M290 -10 C 300 80, 260 150, 280 230" />
        <path d="M-10 110 L 420 100" className="thin" />
        <path d="M210 -10 L 200 230" className="thin" />
      </svg>
      <span className="home-hero2-sun" aria-hidden />
    </>
  );
}

/** Beranda penyedia: cari kebutuhan, kebutuhan sekitar & semua, plus pintasan agen pencari kerja. */
function ProviderHome() {
  const { area, needs, myProviderServices } = useStore();
  const [pick, setPick] = useState(false);
  const reach = useMemo(() => withNeighbors([area]), [area]);
  const open = needs.filter((n) => n.status === "open" && !n.mine).sort((a, b) => b.createdAt - a.createdAt);
  const nearby = open.filter((n) => n.areas.some((a) => reach.includes(a)));
  const others = open.filter((n) => !nearby.includes(n));
  const myCats = new Set<string>(myProviderServices.map((s) => s.category));
  const cats = [...MAIN_CATEGORIES].sort((a, b) => Number(myCats.has(b.code)) - Number(myCats.has(a.code)));

  return (
    <div className="page">
      <section className="home-hero2">
        <HeroStreets />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons3d/megaphone.webp" alt="" className="home-hero2-pin" aria-hidden />
        <div className="relative">
          <LocationBar onOpen={() => setPick(true)} />
          <h1 className="home-hero2-title">
            Cari kerja di sekitar <span className="whitespace-nowrap">{areaShort(area)}?</span>
          </h1>
          <p className="home-hero2-sub">
            {nearby.length} tetangga sedang butuh bantuan. <span className="hand">dari tetangga, untuk tetangga.</span>
          </p>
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

      <AgentInboxPromo />

      <section className="section">
        <SectionHead title="Sekitar yang butuh bantuan" sub={`${areaShort(area)} dan area sebelah`}>
          <Link href="/search" className="link">
            Semua <ChevronRight size={14} />
          </Link>
        </SectionHead>
        {nearby.length ? (
          <NeedPosts list={nearby.slice(0, 5)} />
        ) : (
          <p className="text-sm muted mt-2">Belum ada kebutuhan terbuka di sekitarmu. Jadwalkan agen supaya kamu dikabari saat ada yang baru.</p>
        )}
      </section>

      {others.length > 0 && (
        <section className="section">
          <SectionHead title="Semua kebutuhan" sub="Dari area lain di sekitar kampus">
            <Link href="/search" className="link">
              Cari <ChevronRight size={14} />
            </Link>
          </SectionHead>
          <NeedPosts list={others.slice(0, 6)} />
        </section>
      )}

      <Sheet open={pick} onClose={() => setPick(false)} label="Pilih lokasi" title={<b className="sheet-title">Lokasimu di mana?</b>}>
        <AreaSheet onDone={() => setPick(false)} />
      </Sheet>
    </div>
  );
}

function RequesterHome() {
  const router = useRouter();
  const { area, listedServices: allServices, role, plans, user, myLoc } = useStore();
  const interests = user?.interests ?? [];
  const pickupPref = user?.pickupPref ?? null;
  const todo = plans.filter((x) => planStatus(x) === "scheduled").length;
  const [q, setQ] = useState("");
  const [pick, setPick] = useState(false);
  const reach = useMemo(() => withNeighbors([area]), [area]);
  const near = useMemo(() => allServices.filter((s) => s.areas.some((a) => reach.includes(a))), [allServices, reach]);
  const nearest = useMemo(() => allServices.map((s) => ({ s, km: distanceKm(myLoc, serviceLocation(s)) })).sort((a, b) => a.km - b.km).slice(0, 4), [allServices, myLoc]);
  const mounted = useMounted();
  const openNow = mounted ? near.filter((s) => isOpenAt(s.schedule) === true).slice(0, 8) : [];
  const fresh = [...near].sort((a, b) => a.createdDaysAgo - b.createdDaysAgo).slice(0, 4);
  const popular = [...near].sort((a, b) => provider(b.providerId).completed - provider(a.providerId).completed).slice(0, 4);
  // Dari pendaftaran: kategori yang sering dibutuhkan tampil duluan, jasa yang menjemput diutamakan kalau diminta.
  const cats = [...MAIN_CATEGORIES].sort((a, b) => Number(interests.includes(b.code)) - Number(interests.includes(a.code)));
  const forYou = role === "requester" && interests.length ? near.filter((s) => interests.includes(s.category)).sort((a, b) => (pickupPref ? Number(b.pickup === true) - Number(a.pickup === true) : 0)).slice(0, 4) : [];

  const go = (text: string) => text.trim() && router.push(`/search?q=${encodeURIComponent(text.trim())}`);

  return (
    <div className="page">
      <section className="home-hero2">
        <HeroStreets />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons3d/pin.webp" alt="" className="home-hero2-pin" aria-hidden />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons3d/sparkles.webp" alt="" className="home-hero2-spark" aria-hidden />
        <div className="relative">
          <LocationBar onOpen={() => setPick(true)} />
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

      <Link href="/need/new" className="promo">
        <span className="promo-3d" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons3d/megaphone.webp" alt="" width={30} height={30} />
        </span>
        <span className="flex-1 min-w-0">
          <b className="row-title">Tidak ketemu yang pas?</b>
          <span className="row-sub">Posting kebutuhan + fee, biar penyedia sekitar yang datang.</span>
        </span>
        <ArrowRight size={18} className="muted" />
      </Link>

      {nearest.length > 0 && (
        <section className="section">
          <SectionHead title="Terdekat dari kamu" sub="Diurutkan dari jarak ke lokasimu">
            <Link href="/search" className="link">
              Semua <ChevronRight size={14} />
            </Link>
          </SectionHead>
          <div className="list card-grid">
            {nearest.map(({ s }) => (
              <ServiceCard key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      {role === "requester" && (
        <Link href="/agenda" className="promo lg:!hidden">
          <span className="promo-3d" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons3d/calendar.webp" alt="" width={30} height={30} />
          </span>
          <span className="flex-1 min-w-0">
            <b className="row-title">{todo ? `${todo} kebutuhan terjadwal` : "Jadwalkan kebutuhanmu"}</b>
            <span className="row-sub">Agenda: atur jadwal, Oper memposting ke penyedia sekitar pada waktunya.</span>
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
      

      <Sheet open={pick} onClose={() => setPick(false)} label="Pilih lokasi" title={<b className="sheet-title">Cari jasa dari mana?</b>}>
        <AreaSheet onDone={() => setPick(false)} />
      </Sheet>
    </div>
  );
}

/** Nama jalan untuk sebuah titik (Nominatim), null selama dimuat atau bila tidak ketemu. */
function usePlaceName(p: LatLng | null | undefined) {
  const key = p ? `${p.lat.toFixed(4)},${p.lng.toFixed(4)}` : "";
  const [name, setName] = useState<{ key: string; name: string | null } | null>(null);
  useEffect(() => {
    if (!p) return;
    let stop = false;
    reverseName(p).then((n) => !stop && setName({ key, name: n }));
    return () => {
      stop = true;
    };
    // key mewakili isi p
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return p && name?.key === key ? name.name : null;
}

/** Baris lokasi ala aplikasi ojek: default alamat domisili, bisa diganti lokasi saat ini untuk sesi ini. */
function LocationBar({ onOpen }: { onOpen: () => void }) {
  const { here, user, area, myLoc } = useStore();
  const named = usePlaceName(here || user?.loc ? myLoc : null);
  const kind = here?.kind === "gps" ? "Lokasi saat ini" : here ? "Titik yang dipilih" : user?.loc ? "Alamat domisili" : "Area";
  const Icon = here?.kind === "gps" ? Navigation : here ? MapPin : user?.loc ? House : MapPin;
  return (
    <button className="home-loc" onClick={onOpen} aria-label={`Lokasi: ${kind}. Ganti lokasi`}>
      <span className="home-loc-ico">
        <Icon size={15} />
      </span>
      <span className="min-w-0 text-left">
        <span className="home-loc-k">{kind}</span>
        <span className="home-loc-v">{named ?? areaLabel(area)}</span>
      </span>
      <ChevronDown size={16} className="shrink-0 opacity-80" />
    </button>
  );
}

/** Pilih asal pencarian: domisili (default), GPS, atau titik di peta. Domisili bisa diubah dari sini. */
function AreaSheet({ onDone }: { onDone: () => void }) {
  const { area, homeArea, user, here, setHere, signIn, toast } = useStore();
  const homeName = usePlaceName(user?.loc);
  const [mode, setMode] = useState<"list" | "map">("list");
  const [loc, setLoc] = useState<LatLng | null>(here?.loc ?? user?.loc ?? null);
  const [gps, setGps] = useState<"idle" | "busy" | "denied" | "far">("idle");
  const [saving, setSaving] = useState(false);

  const useGps = () => {
    if (!navigator.geolocation) return setGps("denied");
    setGps("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (!inBounds(p)) return setGps("far");
        setGps("idle");
        setHere({ loc: p, kind: "gps" });
        onDone();
      },
      () => setGps("denied"),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };
  const saveHome = async () => {
    if (!loc || !user?.id) return;
    setSaving(true);
    try {
      const r = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ loc }) });
      const d = (await r.json()) as { user?: { area: AreaCode; loc: LatLng | null }; error?: string };
      if (!r.ok || !d.user) return toast(d.error ?? "Gagal menyimpan lokasi");
      signIn({ ...user, loc: d.user.loc }, d.user.area);
      setHere(null);
      toast("Alamat domisili diperbarui.");
      onDone();
    } catch {
      toast("Gagal menyimpan, cek koneksi");
    } finally {
      setSaving(false);
    }
  };

  if (mode === "map")
    return (
      <div className="sheet-body grid gap-3">
        <LocationPicker value={loc} onChange={setLoc} fallbackArea={area} label="Tandai titik" height={260} />
        <div className="grid gap-2 sm:grid-cols-2">
          <button
            className="cta"
            disabled={!loc}
            onClick={() => {
              if (!loc) return;
              setHere({ loc, kind: "map" });
              onDone();
            }}
          >
            Pakai titik ini
          </button>
          {user?.id && (
            <button className="btn" disabled={!loc || saving} onClick={saveHome}>
              {saving ? "Menyimpan…" : "Jadikan alamat domisili"}
            </button>
          )}
        </div>
        <button className="link justify-self-start text-sm" onClick={() => setMode("list")}>
          Kembali
        </button>
      </div>
    );

  return (
    <div className="sheet-body grid gap-2">
      <button
        className={`loc-opt ${!here ? "on" : ""}`}
        onClick={() => {
          setHere(null);
          onDone();
        }}
      >
        <span className="loc-opt-ico">
          <House size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="loc-opt-k">{user?.loc ? "Alamat domisili" : `Area ${areaLabel(homeArea)}`}</span>
          <span className="loc-opt-v">{user?.loc ? (homeName ?? areaLabel(areaOf(user.loc).area)) : user?.id ? "Titik domisili belum ditandai. Tandai lewat \u201cPilih titik di peta\u201d." : "Masuk dulu untuk menyimpan alamat domisili"}</span>
        </span>
        {!here && <Check size={17} className="shrink-0 text-brand" />}
      </button>
      <button className={`loc-opt ${here?.kind === "gps" ? "on" : ""}`} onClick={useGps} disabled={gps === "busy"}>
        <span className="loc-opt-ico">{gps === "busy" ? <LoaderCircle size={17} className="animate-spin" /> : <LocateFixed size={17} />}</span>
        <span className="min-w-0 flex-1">
          <span className="loc-opt-k">Lokasi saat ini</span>
          <span className="loc-opt-v">
            {gps === "denied" ? "Izin lokasi ditolak. Aktifkan di pengaturan browser." : gps === "far" ? "Kamu sedang di luar area Oper (Bandung–Jatinangor)." : gps === "busy" ? "Mencari lokasimu…" : "Pakai GPS untuk sesi ini, domisili tidak berubah"}
          </span>
        </span>
        {here?.kind === "gps" && <Check size={17} className="shrink-0 text-brand" />}
      </button>
      <button className={`loc-opt ${here?.kind === "map" ? "on" : ""}`} onClick={() => setMode("map")}>
        <span className="loc-opt-ico">
          <MapPin size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="loc-opt-k">Pilih titik di peta</span>
          <span className="loc-opt-v">{user?.id ? "Untuk sesi ini, atau jadikan alamat domisili baru" : "Untuk sesi ini"}</span>
        </span>
        {here?.kind === "map" ? <Check size={17} className="shrink-0 text-brand" /> : <ChevronRight size={17} className="shrink-0 text-muted" />}
      </button>
      <p className="mt-1 text-[12.5px] text-muted">Titik hanya dipakai untuk menghitung jarak ke penyedia dan tidak ditampilkan ke siapa pun.</p>
    </div>
  );
}
