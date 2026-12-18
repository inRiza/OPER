"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CalendarDays, Clock, HelpCircle, Info, MapPin, MessageSquareText, Route, Share2, ShieldCheck, Truck, Wallet } from "lucide-react";
import { areaLabel, areaShort, catLabel, isOpenAt, rupiah, scheduleText, timeAgo } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { AssistantPanel } from "@/components/AssistantPanel";
import { CatIcon } from "@/components/icons";
import { ServiceActions } from "@/components/ServiceActions";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, BackLink, Empty, SectionHead, Sheet, TrustBadges, Unknown, cleanTitle } from "@/components/ui";
import { seedReviews } from "@/lib/portfolio";
import { useStore } from "@/lib/store";

export default function ServicePage() {
  const { id } = useParams<{ id: string }>();
  const { allServices, catalogReady, toast, isFull, reviews, replies } = useStore();
  const [ai, setAi] = useState(false);
  const s = allServices.find((x) => x.id === id);
  // Jasa yang baru terbit hanya ada di katalog server: tunggu dulu sebelum bilang "tidak ditemukan".
  if (!s && !catalogReady)
    return (
      <div className="page page-narrow">
        <div className="skeleton h-40 mt-6" />
      </div>
    );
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
  const allReviews = [...reviews.filter((r) => r.providerId === p.id), ...seedReviews(p.id)];
  const open = isOpenAt(s.schedule);
  const full = isFull(s.id);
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
          {!full && open === true && (
            <span className="pill pill-success">
              <Clock size={11} />
              Buka sekarang
            </span>
          )}
          {open === false && <span className="pill">Tutup sekarang</span>}
          {full && <span className="pill pill-warning">Penuh hari ini</span>}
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
                {(pk.leadTime || (pk.includes ?? []).length > 0) && (
                  <div className="text-sm muted">{[pk.leadTime ? `Selesai ${pk.leadTime}` : null, (pk.includes ?? []).length ? `Termasuk ${pk.includes!.join(", ")}` : null].filter(Boolean).join(". ")}</div>
                )}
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
            <Wallet size={16} />
            <div>
              <b className="block">Biaya tambahan</b>
              <div className="muted">
                {s.extraFees == null ? <Unknown /> : s.extraFees.length ? s.extraFees.map((x) => `${x.name}${x.amount != null ? ` +${rupiah(x.amount)}` : ""}${x.condition ? ` (${x.condition})` : ""}`).join("; ") : "Tidak ada biaya tambahan"}
              </div>
            </div>
          </div>
          {(s.minOrder || (s.paymentMethods ?? []).length > 0 || (s.notServed ?? []).length > 0) && (
            <div className="info-row">
              <Info size={16} />
              <div className="grid gap-1">
                {s.minOrder && <div><b>Minimal pesanan:</b> <span className="muted">{s.minOrder}</span></div>}
                {(s.paymentMethods ?? []).length > 0 && <div><b>Bayar:</b> <span className="muted">{s.paymentMethods!.join(", ")}</span></div>}
                {(s.notServed ?? []).length > 0 && <div><b>Tidak melayani:</b> <span className="muted">{s.notServed!.join(", ")}</span></div>}
              </div>
            </div>
          )}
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

      <section className="section">
        <SectionHead title="Ulasan" sub={allReviews.length ? `★ ${(allReviews.reduce((a, r) => a + r.stars, 0) / allReviews.length).toFixed(1).replace(".", ",")} dari ${allReviews.length} ulasan, hanya dari pekerjaan yang dikonfirmasi` : undefined}>
          {allReviews.length > 3 && (
            <Link href={`/p/${p.id}`} className="link text-sm">
              Semua
            </Link>
          )}
        </SectionHead>
        {allReviews.length === 0 ? (
          <p className="text-sm muted">Belum ada ulasan. Ulasan muncul setelah peminta mengonfirmasi pekerjaan selesai.</p>
        ) : (
          <div className="grid gap-2">
            {allReviews.slice(0, 3).map((r) => (
              <article key={r.id} className="card pad">
                <div className="flex items-center gap-2">
                  <Avatar name={r.by} size={28} />
                  <b className="text-sm">{r.by}</b>
                  <span className="review-stars" aria-label={`${r.stars} bintang`}>
                    {"★".repeat(r.stars)}
                    <span className="muted">{"★".repeat(5 - r.stars)}</span>
                  </span>
                  <span className="ml-auto text-xs muted">{timeAgo(r.at)} lalu</span>
                </div>
                {r.tags.length > 0 && (
                  <div className="chips-wrap mt-2">
                    {r.tags.map((t) => (
                      <span key={t} className="pill">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {r.comment && <p className="text-sm mt-2">{r.comment}</p>}
                {replies[r.id] && (
                  <div className="review-reply">
                    <b>Balasan {p.name}</b>
                    <p>{replies[r.id]}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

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
