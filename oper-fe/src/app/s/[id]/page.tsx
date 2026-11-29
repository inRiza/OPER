"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CalendarDays, HelpCircle, MapPin, MessageCircle, Route, Share2, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { areaLabel, areaShort, catLabel, isOpenAt, rupiah, scheduleText } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { AssistantPanel } from "@/components/AssistantPanel";
import { CatIcon } from "@/components/icons";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, Empty, SectionHead, Sheet, TrustBadges, Unknown } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function ServicePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { allServices, openServiceChat, role, persona, toast } = useStore();
  const [ai, setAi] = useState(false);
  const s = allServices.find((x) => x.id === id);
  if (!s)
    return (
      <div className="page pt-6">
        <Empty icon={<HelpCircle size={26} />} title="Jasa tidak ditemukan">
          <Link href="/" className="btn mt-3">
            Ke beranda
          </Link>
        </Empty>
      </div>
    );
  const p = provider(s.providerId);
  const open = isOpenAt(s.schedule);
  const mine = s.providerId === "me" || s.providerId === persona.providerId;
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
    <div className="page pt-3">
      <button className="link mb-3" onClick={() => router.back()}>
        <ArrowLeft size={15} /> Kembali
      </button>

      <div className="job-hero">
        <div className="flex items-center gap-2">
          <span className="pill pill-brand">
            <CatIcon code={s.category} size={12} />
            {catLabel(s.category)}
          </span>
          {open === true && (
            <span className="pill pill-success">
              <span className="pulse" />
              Buka sekarang
            </span>
          )}
          {open === false && <span className="pill">Tutup sekarang</span>}
        </div>
        <h1 className="h1 mt-3">{s.title}</h1>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[var(--ink-soft)]">{s.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {s.routeFrom && s.routeTo && (
            <span className="pill">
              <Route size={11} />
              {areaShort(s.routeFrom)} → {areaShort(s.routeTo)}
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
      </div>

      <div className="card pad mt-3 flex items-center gap-3">
        <Avatar name={p.name} size={50} />
        <div className="min-w-0 flex-1">
          <b className="text-[15.5px]">{p.name}</b>
          <div className="text-[12px] muted mb-1.5">Bergabung {p.joined}</div>
          <TrustBadges p={p} />
        </div>
      </div>

      <section className="section">
        <SectionHead title="Paket & tarif" sub="Ditulis oleh penyedia" />
        <div className="card overflow-hidden">
          {s.packages.map((pk, i) => (
            <div key={pk.name} className={`flex items-center justify-between gap-3 px-4 py-3.5 ${i ? "border-t border-[var(--line-2)]" : ""}`}>
              <div>
                <b className="text-[14.5px]">{pk.name}</b>
                {pk.note && <div className="text-[12px] muted">{pk.note}</div>}
              </div>
              {pk.priceMin != null ? (
                <span className="tabular font-extrabold text-[16px]">
                  {rupiah(pk.priceMin)}
                  {pk.priceMax ? `–${rupiah(pk.priceMax).replace("Rp", "")}` : ""}
                  {pk.unit && <small className="muted font-semibold text-[12px]">/{pk.unit}</small>}
                </span>
              ) : (
                <Unknown />
              )}
            </div>
          ))}
        </div>
        <div className="grid gap-2 mt-3">
          <div className="panel px-4 py-3 flex gap-3 text-[13.5px]">
            <CalendarDays size={17} className="text-[var(--brand)] flex-none mt-0.5" />
            <div>
              <b>Jadwal</b>
              <div className="muted">{s.schedule ? scheduleText(s.schedule) : <Unknown />}</div>
            </div>
          </div>
          <div className="panel px-4 py-3 flex gap-3 text-[13.5px]">
            <ShieldCheck size={17} className="text-[var(--brand)] flex-none mt-0.5" />
            <div>
              <b>Syarat</b>
              <div className="muted">{s.terms ?? <Unknown />}</div>
            </div>
          </div>
          <div className="panel px-4 py-3 flex gap-3 text-[13.5px]">
            <MapPin size={17} className="text-[var(--brand)] flex-none mt-0.5" />
            <div>
              <b>Area layanan</b>
              <div className="muted">{s.areas.map(areaLabel).join(" · ")}</div>
            </div>
          </div>
        </div>
      </section>

      {s.faq.length > 0 && (
        <section className="section">
          <SectionHead title="Tanya jawab" />
          <div className="grid gap-2">
            {s.faq.map((f) => (
              <details key={f.q} className="panel px-4 py-3 text-[14px]">
                <summary className="font-bold cursor-pointer">{f.q}</summary>
                <p className="muted mt-1.5">{f.a}</p>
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

      <div className="sticky bottom-[calc(80px+env(safe-area-inset-bottom))] lg:bottom-4 z-10 mt-6 flex gap-2">
        <button className="icon-btn !w-[54px] !h-[54px] !rounded-2xl" onClick={share} aria-label="Bagikan">
          <Share2 size={19} />
        </button>
        <button className="ai-btn !min-h-[54px] !rounded-2xl !px-4" onClick={() => setAi(true)} aria-label="Tanya AI tentang jasa ini">
          <Sparkles size={17} />
        </button>
        <button
          className="cta flex-1"
          disabled={mine || role === "provider"}
          onClick={() => {
            const cid = openServiceChat(s.id);
            router.push(`/chat/${cid}`);
          }}
        >
          <span className="cta-shine" aria-hidden="true" />
          <MessageCircle size={19} />
          <span>{mine ? "Ini jasamu" : role === "provider" ? "Ganti ke peran peminta untuk chat" : `Chat ${p.name}`}</span>
        </button>
      </div>

      <Sheet open={ai} onClose={() => setAi(false)} label="Tanya AI">
        <div className="h-[70dvh] flex flex-col">
          <AssistantPanel sources={[s]} context="jasa ini" onCite={() => {}} onClose={() => setAi(false)} />
        </div>
      </Sheet>
    </div>
  );
}
