"use client";

import Link from "next/link";
import { Photo } from "@/components/Photo";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { BadgeCheck, Clock3, Grid3x3, HelpCircle, MessageSquareText, Pencil, Pin, Star, Store } from "lucide-react";
import { catLabel, timeAgo } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { CatIcon } from "@/components/icons";
import { ServiceCard } from "@/components/ServiceCard";
import { Avatar, BackLink, Empty } from "@/components/ui";
import { seedReviews } from "@/lib/portfolio";
import { photoFor } from "@/lib/photos";
import { gallery } from "@/lib/workshots";
import { useStore } from "@/lib/store";

type Tab = "work" | "reviews" | "services";

export default function ProviderProfile() {
  const { id } = useParams<{ id: string }>();
  const { allServices, isPaused, reviews, ready, shots: myShots, profiles, replies, myProviderId } = useStore();
  const own = id === myProviderId;
  const prof = profiles[id];
  const [tab, setTab] = useState<Tab>("work");
  const p = provider(id);
  const services = allServices.filter((s) => s.providerId === id && (own || !isPaused(s.id)));
  const shots = useMemo(() => gallery(id, allServices, myShots, prof), [id, allServices, myShots, prof]);
  // Sampul: foto unggahan penyedia kalau ada, selain itu foto lebar sesuai kategori jasa pertamanya.
  const ownPhoto = shots.find((x) => x.kind !== "sample")?.photo;
  const cover = ownPhoto ?? (services[0] ? photoFor(services[0].category, 5, 1200, 440) : null);
  const replyMin = prof?.replyMin !== undefined ? prof.replyMin : p.replyMin;
  const hasSamples = shots.some((x) => x.kind === "sample");
  const all = useMemo(() => [...reviews.filter((r) => r.providerId === id), ...seedReviews(id)], [reviews, id]);
  const mineCount = reviews.filter((r) => r.providerId === id).length;
  const rating = all.length ? all.reduce((a, r) => a + r.stars, 0) / all.length : null;
  const pct = p.recommendTotal ? Math.round((p.recommendYes / p.recommendTotal) * 100) : null;

  if (ready && p.id === "me" && id !== "me")
    return (
      <div className="page page-narrow">
        <BackLink />
        <Empty icon={<HelpCircle size={26} />} title="Penyedia tidak ditemukan" />
      </div>
    );

  return (
    <div className="page page-narrow">
      <BackLink />
      {cover && (
        <div className="prof-cover" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" />
        </div>
      )}
      <header className={cover ? "ig-head ig-head-cover" : "ig-head"}>
        <Avatar name={p.name} size={84} />
        <div className="ig-stats">
          <div>
            <b className="tabular">{p.completed + mineCount}</b>
            <span>job selesai</span>
          </div>
          <div>
            <b className="tabular">{rating ? rating.toFixed(1).replace(".", ",") : "–"}</b>
            <span>rating</span>
          </div>
          <div>
            <b className="tabular">{pct != null ? `${pct}%` : "–"}</b>
            <span>rekomendasi</span>
          </div>
        </div>
      </header>
      <div className="mt-3">
        <h1 className="h2 flex items-center gap-2">
          {p.name} {p.verified && <BadgeCheck size={18} className="text-[var(--success)]" aria-label="Terverifikasi" />}
        </h1>
        <p className="text-sm muted mt-1 flex flex-wrap gap-x-3 gap-y-1">
          <span>Bergabung {p.joined}</span>
          {replyMin != null && (
            <span className="inline-flex items-center gap-1">
              <Clock3 size={12} /> balas ±{replyMin < 60 ? `${replyMin} mnt` : `${replyMin / 60} jam`}
            </span>
          )}
          <span>{services.length} layanan</span>
        </p>
        {prof?.bio && <p className="provider-bio">{prof.bio}</p>}
        <div className="chips-wrap mt-2">
          {[...new Set(services.map((s) => s.category))].map((c) => (
            <span key={c} className="pill pill-brand">
              <CatIcon code={c} size={12} /> {catLabel(c)}
            </span>
          ))}
        </div>
        {own && (
          <Link href="/me/kelola" className="cta mt-3">
            <Pencil size={16} /> Kelola halamanku
          </Link>
        )}
        {!own && services[0] && (
          <Link href={`/s/${services[0].id}`} className="btn btn-block mt-3">
            <MessageSquareText size={16} /> Lihat layanan &amp; chat
          </Link>
        )}
      </div>

      <div className="ig-tabs mt-4" role="tablist">
        {([["work", <Grid3x3 key="i" size={16} />, "Hasil kerja"], ["reviews", <Star key="i" size={16} />, `Ulasan (${all.length})`], ["services", <Store key="i" size={16} />, "Layanan"]] as const).map(([k, icon, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            {icon} {label}
          </button>
        ))}
      </div>

      {tab === "work" && (
        <>
          <div className="ig-grid">
            {shots.map((s) => (
              <Link key={s.id} href={s.serviceId ? `/s/${s.serviceId}` : "#"} className="ig-tile has-photo">
                <Photo src={s.photo} alt={s.caption} />
                {s.pinned && (
                  <span className="shot-badge" aria-label="Disematkan">
                    <Pin size={10} /> sematan
                  </span>
                )}
                {!s.pinned && s.kind === "job" && <span className="shot-badge job">dari pekerjaan di Oper</span>}
                <span className="ig-cap">
                  <b>{s.caption}</b>
                  <small>{s.daysAgo ? `${s.daysAgo} hari lalu` : "hari ini"}</small>
                </span>
              </Link>
            ))}
          </div>
          {hasSamples && <p className="footnote mt-2">🧪 Sebagian foto adalah contoh dari Unsplash untuk penyedia seed. Foto unggahan penyedia tampil paling depan.</p>}
        </>
      )}

      {tab === "reviews" && (
        <div className="grid gap-2 mt-3">
          {all.length === 0 && <Empty icon={<Star size={24} />} title="Belum ada ulasan">Ulasan muncul setelah pekerjaan dikonfirmasi peminta.</Empty>}
          {all.map((r) => (
            <article key={r.id} className="card pad">
              <div className="flex items-center gap-2">
                <Avatar name={r.by} size={28} />
                <b className="text-sm">{r.by}</b>
                <span className="review-stars" aria-label={`${r.stars} bintang`}>{"★".repeat(r.stars)}<span className="muted">{"★".repeat(5 - r.stars)}</span></span>
                <span className="ml-auto text-xs muted">{timeAgo(r.at)} lalu</span>
              </div>
              {r.tags.length > 0 && (
                <div className="chips-wrap mt-2">
                  {r.tags.map((t) => (
                    <span key={t} className="pill">{t}</span>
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
              {r.id.startsWith("seed-") ? <p className="text-xs muted mt-1">🧪 contoh</p> : <p className="text-xs text-[var(--success)] mt-1">Dari pekerjaan terkonfirmasi di Oper</p>}
            </article>
          ))}
        </div>
      )}

      {tab === "services" && (
        <div className="list mt-3">
          {services.map((s) => (
            <ServiceCard key={s.id} s={s} compact />
          ))}
        </div>
      )}
    </div>
  );
}
