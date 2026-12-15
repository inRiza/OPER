"use client";

import Link from "next/link";
import { BadgeCheck, CalendarDays, ChevronRight, LayoutDashboard, ListChecks, Moon, RotateCcw, Store, UserRound, Wrench } from "lucide-react";
import { areaLabel } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, Meta, SectionHead, Ticker, cleanTitle } from "@/components/ui";
import { orderPhase, type Order } from "@/lib/orders";
import { useState } from "react";
import { useStore, type Role } from "@/lib/store";

export default function Me() {
  const { role, set, persona, area, theme, myProviderServices, allConvs, reset, toast, orders, prefs, allServices, plans } = useStore();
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
          <div className="list card-grid">
            {myProviderServices.map((s) => (
              <ServiceCard key={s.id} s={s} compact />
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
          <Link href="/status" className="row-link">
            <span className="row-ico">
              <ListChecks size={16} />
            </span>
            <span className="flex-1">
              <b className="row-title">Status fitur</b>
              <span className="row-sub">Mana yang jalan, simulasi, dan rencana</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </Link>
          <div className="row-link">
            <span className="row-ico">
              <Moon size={16} />
            </span>
            <span className="flex-1 row-title">Mode gelap</span>
            <button className="switch" role="switch" aria-checked={theme === "dark"} aria-label="Mode gelap" onClick={() => set("theme", theme === "dark" ? "light" : "dark")} />
          </div>
          <button className="row-link w-full text-left" onClick={reset}>
            <span className="row-ico">
              <RotateCcw size={16} />
            </span>
            <span className="flex-1">
              <b className="row-title">Reset data demo</b>
              <span className="row-sub">Hapus chat, postingan, dan jasa buatan sendiri di perangkat ini</span>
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
