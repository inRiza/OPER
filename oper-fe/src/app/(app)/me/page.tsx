"use client";

import Link from "next/link";
import { BadgeCheck, CalendarDays, ChevronRight, LayoutDashboard, RotateCcw, Store, UserRound, Wrench } from "lucide-react";
import { MAIN_CATEGORIES, areaLabel, areaOf, type AreaCode, type CategoryCode, type LatLng } from "@oper/be/domain";
import { LocationPicker } from "@/components/LocationPicker";
import { provider, type Service } from "@oper/be/seed";
import { FIELD_LABEL, completeness } from "@oper/be/kb";
import { ModelSetting } from "@/components/ModelPicker";
import { PICKUP_OPTIONS, Select } from "@/components/Select";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, Meta, SectionHead, Ticker, cleanTitle } from "@/components/ui";
import { orderPhase, type Order } from "@/lib/orders";
import { useState } from "react";
import { useStore, type Role } from "@/lib/store";

export default function Me() {
  const { role, set, persona, area, myProviderServices, allConvs, resetDemo, resetting, toast, orders, prefs, allServices, plans } = useStore();
  const planCount = plans.filter((x) => !x.done).length;
  const prefServices = allServices.filter((x) => prefs.includes(x.id));
  const p = persona.providerId ? provider(persona.providerId) : null;
  const jobs = allConvs.filter((c) => c.myRole === role && c.job);
  const done = jobs.filter((c) => c.job?.status === "done").length;
  const pick = (r: Role) => {
    set("role", r);
    toast(r === "requester" ? "Sekarang sebagai Sari (peminta)" : "Sekarang sebagai Pak Asep (penyedia)");
  };

  return (
    <div className="page page-narrow page-head">
      <div className="flex items-center gap-4">
        <Avatar name={persona.name} size={56} />
        <div>
          <h1 className="h1">{persona.name}</h1>
          <div className="text-sm muted">
            <Meta items={[areaLabel(area), role === "requester" ? "peminta jasa" : "penyedia jasa"]} />
          </div>
          {p?.verified && (
            <span className="pill pill-success mt-2">
              <BadgeCheck size={12} /> Nomor terverifikasi (simulasi)
            </span>
          )}
        </div>
      </div>

      <section className="section">
        <SectionHead title="Peran demo" sub="Satu akun bisa memakai jasa hari ini dan menawarkan jasa besok. Untuk demo, peran dipisah." />
        <div className="segmented" role="tablist">
          <button role="tab" aria-selected={role === "requester"} onClick={() => pick("requester")}>
            <UserRound size={15} /> Peminta: Sari
          </button>
          <button role="tab" aria-selected={role === "provider"} onClick={() => pick("provider")}>
            <Wrench size={15} /> Penyedia: Pak Asep
          </button>
        </div>
      </section>

      <section className="section grid grid-cols-3 gap-2">
        <div className="stat">
          <span className="label">Pekerjaan</span>
          <b>
            <Ticker value={jobs.length} format={String} />
          </b>
        </div>
        <div className="stat">
          <span className="label">Selesai</span>
          <b>
            <Ticker value={done} format={String} />
          </b>
        </div>
        <div className="stat">
          <span className="label">Jasa</span>
          <b>
            <Ticker value={myProviderServices.length} format={String} />
          </b>
        </div>
      </section>

      {role === "requester" && orders.length > 0 && (
        <section className="section">
          <SectionHead title="Pesanan" sub="Status dan perjalanan dipantau sistem" />
          <div className="grid gap-2">
            {orders.map((o) => (
              <OrderRow key={o.id} o={o} />
            ))}
          </div>
        </section>
      )}

      {role === "requester" && <NeedsSection />}

      <ModelSetting />

      <section className="section">
        <SectionHead title="Preferensi" sub="Jasa yang kamu simpan. Agen Cari mengutamakannya saat mencari kebutuhan yang cocok." />
        {prefServices.length ? (
          <div className="list">
            {prefServices.map((x) => (
              <ServiceCard key={x.id} s={x} />
            ))}
          </div>
        ) : (
          <p className="text-sm muted">Belum ada. Tekan ikon simpan di kartu jasa untuk menjadikannya preferensi.</p>
        )}
      </section>

      {myProviderServices.length > 0 && (
        <section className="section">
          <SectionHead title="Jasa saya">
            <Link href="/me/services/new" className="link">
              + Tambah
            </Link>
          </SectionHead>
          <div className="grid gap-3">
            {myProviderServices.map((s) => (
              <MyServiceRow key={s.id} s={s} />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="card overflow-hidden">
          {(role === "provider" || myProviderServices.length > 0) && (
            <Link href="/me/kelola" className="row-link">
              <span className="row-ico">
                <LayoutDashboard size={16} />
              </span>
              <span className="flex-1">
                <b className="row-title">Kelola halaman penyedia</b>
                <span className="row-sub">Edit jasa & tarif, unggah hasil kerja, balas ulasan</span>
              </span>
              <ChevronRight size={16} className="muted" />
            </Link>
          )}
          <Link href="/agenda" className="row-link">
            <span className="row-ico">
              <CalendarDays size={16} />
            </span>
            <span className="flex-1">
              <b className="row-title">Agenda</b>
              <span className="row-sub">{planCount ? `${planCount} rencana belum selesai` : "Catat kebutuhan minggu ini"}</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </Link>
          <Link href="/me/services/new" className="row-link">
            <span className="row-ico">
              <Store size={16} />
            </span>
            <span className="flex-1">
              <b className="row-title">Tawarkan jasa</b>
              <span className="row-sub">Ceritakan jasamu, AI menyiapkan profilnya</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </Link>
          <button className="row-link w-full text-left" disabled={resetting} aria-busy={resetting} onClick={() => void resetDemo()}>
            <span className="row-ico">{resetting ? <span className="spin" aria-hidden="true" /> : <RotateCcw size={16} />}</span>
            <span className="flex-1">
              <b className="row-title">{resetting ? "Mereset data demo…" : "Reset data demo"}</b>
              <span className="row-sub">Kembalikan semua chat dan pesanan ke kondisi awal, di semua perangkat (jasa yang sudah terbit tetap ada)</span>
            </span>
          </button>
        </div>
      </section>

      <p className="footnote mt-8">
        Oper tidak meminta KTP, status, atau institusi. Kepercayaan dibangun dari nomor terverifikasi, pekerjaan selesai, dan konfirmasi pelanggan.
      </p>
    </div>
  );
}

function OrderRow({ o }: { o: Order }) {
  const { allServices } = useStore();
  const [now] = useState(() => Date.now());
  const svc = allServices.find((x) => x.id === o.serviceId);
  if (!svc) return null;
  const ph = orderPhase(o, now);
  const label = { waiting: "Menunggu konfirmasi", accepted: "Diterima", otw: "Dalam perjalanan", arrived: "Sudah sampai", visit: "Datang ke penjual", done: "Selesai" }[ph];
  return (
    <Link href={`/order/${o.id}`} className="order-row">
      <Avatar name={provider(svc.providerId).name} size={40} />
      <span className="min-w-0 flex-1">
        <b className="block truncate">{cleanTitle(svc.title)}</b>
        <span className="text-sm muted">
          <Meta items={[provider(svc.providerId).name, new Date(o.createdAt).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })]} />
        </span>
      </span>
      <span className={`pill ${ph === "done" ? "" : "pill-success"}`}>{label}</span>
      <ChevronRight size={16} className="muted" />
    </Link>
  );
}

/** Layanan milik penyedia: status, kelengkapan untuk agen, ubah, jeda/aktifkan (tersimpan di server). */
function MyServiceRow({ s }: { s: Service }) {
  const { refreshCatalog, toast } = useStore();
  const [busy, setBusy] = useState(false);
  const c = completeness(s);
  const paused = s.status === "paused";
  const toggle = async () => {
    setBusy(true);
    try {
      const r = await fetch(`/api/services/${s.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: paused ? "active" : "paused" }) });
      if (!r.ok) return toast((await r.json()).error ?? "Gagal mengubah status");
      await refreshCatalog();
      toast(paused ? "Layanan aktif lagi dan bisa dicari." : "Layanan dijeda. Tidak muncul di pencarian dan agen.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="kb-row" data-paused={paused || undefined}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <b className="block truncate">{cleanTitle(s.title)}</b>
          <span className="text-sm muted">
            Agen bisa menjawab {c.done} dari {c.total} pertanyaan umum
          </span>
        </div>
        <span className={`pill ${paused ? "pill-warning" : "pill-success"}`}>{paused ? "Dijeda" : "Aktif"}</span>
      </div>
      <div className="track-bar">
        <span style={{ width: `${(c.done / c.total) * 100}%` }} />
      </div>
      {c.missing.length > 0 && <p className="text-xs muted">Belum diisi: {c.missing.map((f) => FIELD_LABEL[f]).join(", ")}</p>}
      <div className="flex flex-wrap gap-2">
        <Link href={`/s/${s.id}`} className="btn btn-sm">
          Lihat
        </Link>
        <Link href={`/me/services/new?edit=${s.id}`} className="btn btn-sm">
          Ubah
        </Link>
        <button className="btn btn-sm btn-ghost" disabled={busy} onClick={toggle}>
          {paused ? "Aktifkan" : "Jeda"}
        </button>
      </div>
    </div>
  );
}


/** Profil kebutuhan dari pendaftaran. Dipakai Agen Cari (area awal, urutan, prompt) dan Beranda. Tersimpan di server. */
function NeedsSection() {
  const { user, area, signIn, toast } = useStore();
  const [draft, setDraft] = useState<{ area: AreaCode; loc: LatLng | null; interests: CategoryCode[]; pickupPref: boolean | null; note: string } | null>(null);
  const [saving, setSaving] = useState(false);
  if (!user?.id) return null;
  const cur = draft ?? { area, loc: user.loc ?? null, interests: user.interests ?? [], pickupPref: user.pickupPref ?? null, note: user.note ?? "" };
  const edit = (p: Partial<typeof cur>) => setDraft({ ...cur, ...p });
  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cur) });
      const d = (await r.json()) as { user?: { area: AreaCode; loc: LatLng | null; interests: CategoryCode[]; pickupPref: boolean | null; note: string | null }; error?: string };
      if (!r.ok || !d.user) return toast(d.error ?? "Gagal menyimpan");
      signIn({ ...user, loc: d.user.loc, note: d.user.note, interests: d.user.interests, pickupPref: d.user.pickupPref }, d.user.area);
      setDraft(null);
      toast("Kebutuhanmu disimpan. Agen Cari memakainya mulai sekarang.");
    } catch {
      toast("Gagal menyimpan, cek koneksi");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="section" id="kebutuhan">
      <SectionHead title="Kebutuhanmu" sub="Dari pendaftaran. Agen Cari mulai dari areamu dan mengutamakan pilihan ini." />
      <div className="card grid gap-4 p-4">
        <LocationPicker value={cur.loc} fallbackArea={cur.area} label="Lokasi tempat tinggal" onChange={(p) => edit({ loc: p, area: areaOf(p).area })} />
        <div>
          <span className="field-label">Biasanya butuh (maks. 5)</span>
          <div className="chips-wrap">
            {MAIN_CATEGORIES.map((c) => {
              const on = cur.interests.includes(c.code);
              return (
                <button key={c.code} type="button" className={`chip chip-sm ${on ? "on" : ""}`} aria-pressed={on} onClick={() => edit({ interests: on ? cur.interests.filter((x) => x !== c.code) : cur.interests.length >= 5 ? cur.interests : [...cur.interests, c.code] })}>
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
        <label className="block">
          <span className="field-label">Ceritakan kebutuhanmu</span>
          <textarea className="field min-h-20 resize-none py-2.5" rows={3} maxLength={200} value={cur.note} onChange={(e) => edit({ note: e.target.value })} placeholder="mis. sering butuh angkut barang kos tiap akhir semester" />
          <span className="wiz-hint">Boleh untuk hal yang tidak ada di pilihan. Agen Cari membacanya sebagai preferensi.</span>
        </label>
        <div>
          <span className="field-label">Lebih suka</span>
          <Select label="Preferensi antar-jemput" value={cur.pickupPref} options={PICKUP_OPTIONS} onChange={(v) => edit({ pickupPref: v })} />
        </div>
        {draft && (
          <button className="cta" disabled={saving} onClick={save}>
            {saving ? "Menyimpan…" : "Simpan kebutuhan"}
          </button>
        )}
      </div>
    </section>
  );
}
