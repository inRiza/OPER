"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Clock, HelpCircle, MapPin, MessageSquareText, Route, Share2, ShieldCheck, Truck } from "lucide-react";
import { areaLabel, areaShort, catLabel, isOpenAt, rupiah, scheduleText } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { AssistantPanel } from "@/components/AssistantPanel";
import { CatIcon } from "@/components/icons";
import { ServiceActions } from "@/components/ServiceActions";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, BackLink, Empty, SectionHead, Sheet, TrustBadges, Unknown, cleanTitle } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function ServicePage() {
  const { id } = useParams<{ id: string }>();
  const { allServices, toast } = useStore();
  const [ai, setAi] = useState(false);
  const s = allServices.find((x) => x.id === id);
  if (!s)
    return (
      <div className="page page-narrow">
        <BackLink />
        <Empty icon={<HelpCircle size={26} />} title="Jasa tidak ditemukan">
          <Link href="/beranda" className="btn mt-3">
            Ke beranda
          </Link>
        </Empty>
      </div>
    );
  const p = provider(s.providerId);
  const open = isOpenAt(s.schedule);
  const others = allServices.filter((x) => x.providerId === s.providerId && x.id !== s.id);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: s.title, text: `${s.title} di Oper`, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link disalin, siap dibagikan ke grup");
      }
    } catch {}
  };

  return (
    <div className="page page-narrow">
      <BackLink />

      <div className="job-hero">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill pill-brand">
            <CatIcon code={s.category} size={12} />
            {catLabel(s.category)}
          </span>
          {open === true && (
            <span className="pill pill-success">
              <Clock size={11} />
              Buka sekarang
            </span>
          )}
          {open === false && <span className="pill">Tutup sekarang</span>}
        </div>
        <h1 className="h1 mt-3">{cleanTitle(s.title)}</h1>
        <p className="mt-2 text-md text-[var(--ink-soft)]">{s.description}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {s.routeFrom && s.routeTo && (
            <span className="pill">
              <Route size={11} />
              {areaShort(s.routeFrom)} – {areaShort(s.routeTo)}
            </span>
          )}
          <span className="pill">
            <MapPin size={11} />
            {s.areas.map(areaShort).join(", ")}
          </span>
          {s.pickup === true && (
            <span className="pill pill-brand">
              <Truck size={11} /> Antar-jemput / datang
            </span>
          )}
          {s.pickup == null && <Unknown>Antar-jemput tidak disebut</Unknown>}
        </div>
        <button type="button" className="link mt-4" onClick={() => setAi(true)}>
          <MessageSquareText size={15} /> Tanya agen tentang jasa ini
        </button>
      </div>

      <div className="card pad mt-3 flex items-start gap-3">
        <Avatar name={p.name} size={48} />
        <div className="min-w-0 flex-1">
          <b className="text-md block">{p.name}</b>
          <div className="text-sm muted mb-2">Bergabung {p.joined}</div>
          <TrustBadges p={p} />
          <Link href={`/p/${p.id}`} className="link text-sm mt-2">
            Lihat profil, hasil kerja &amp; ulasan
          </Link>
        </div>
      </div>

      <section className="section">
        <SectionHead title="Paket & tarif" sub="Ditulis oleh penyedia" />
        <div className="card overflow-hidden">
          {s.packages.map((pk) => (
            <div key={pk.name} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <b className="text-base block">{pk.name}</b>
                {pk.note && <div className="text-sm muted">{pk.note}</div>}
              </div>
              {pk.priceMin != null ? (
                <span className="tabular font-semibold text-md">
                  {rupiah(pk.priceMin)}
                  {pk.priceMax ? `–${rupiah(pk.priceMax).replace("Rp", "")}` : ""}
                  {pk.unit && <small className="muted font-normal text-sm">/{pk.unit}</small>}
                </span>
              ) : (
                <Unknown />
              )}
            </div>
          ))}
        </div>
        <div className="card mt-3 overflow-hidden">
          <div className="info-row">
            <CalendarDays size={16} />
            <div>
              <b className="block">Jadwal</b>
              <div className="muted">{s.schedule ? scheduleText(s.schedule) : <Unknown />}</div>
            </div>
          </div>
          <div className="info-row">
            <ShieldCheck size={16} />
            <div>
              <b className="block">Syarat</b>
              <div className="muted">{s.terms ?? <Unknown />}</div>
            </div>
          </div>
          <div className="info-row">
            <MapPin size={16} />
            <div>
              <b className="block">Area layanan</b>
              <div className="muted">{s.areas.map(areaLabel).join(", ")}</div>
            </div>
          </div>
        </div>
      </section>

      {s.faq.length > 0 && (
        <section className="section">
          <SectionHead title="Tanya jawab" />
          <div className="card overflow-hidden">
            {s.faq.map((f) => (
              <details key={f.q} className="info-row !block">
                <summary className="font-semibold cursor-pointer">{f.q}</summary>
                <p className="muted mt-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="section">
          <SectionHead title={`Jasa lain dari ${p.name}`} />
          <div className="list">
            {others.map((o) => (
              <ServiceCard key={o.id} s={o} compact />
            ))}
          </div>
        </section>
      )}

      <div className="detail-bar">
        <button className="icon-btn icon-btn-lg" onClick={share} aria-label="Bagikan" title="Bagikan">
          <Share2 size={18} />
        </button>
        <ServiceActions s={s} large className="flex-1" />
      </div>

      <Sheet open={ai} onClose={() => setAi(false)} label="Tanya AI">
        <div className="h-[70dvh] flex flex-col">
          <AssistantPanel sources={[s]} context="jasa ini" onCite={() => {}} onClose={() => setAi(false)} />
        </div>
      </Sheet>
    </div>
  );
}
