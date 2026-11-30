"use client";

import Link from "next/link";
import { BadgeCheck, ChevronRight, ListChecks, Moon, RotateCcw, Store, UserRound, Wrench } from "lucide-react";
import { areaLabel } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, Meta, SectionHead, Ticker } from "@/components/ui";
import { useStore, type Role } from "@/lib/store";

export default function Me() {
  const { role, set, persona, area, theme, myProviderServices, allConvs, reset, toast } = useStore();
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
