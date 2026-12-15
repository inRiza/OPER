"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { BadgeCheck, CheckCircle2, Clock, MapPin, Route, Truck } from "lucide-react";
import { areaShort, catLabel, isOpenAt } from "@oper/be/domain";
import { priceFrom, priceUnit, provider, type Service } from "@oper/be/seed";
import { useStore } from "@/lib/store";
import { ServiceActions } from "./ServiceActions";
import { Avatar, Meta, Price, Unknown, cleanTitle, useMounted } from "./ui";

type Props = { s: Service; cite?: number; highlight?: boolean; compact?: boolean };

export const ServiceCard = forwardRef<HTMLDivElement, Props>(function ServiceCard({ s, cite, highlight, compact }, ref) {
  const { prefs, isFull } = useStore();
  const full = isFull(s.id);
  const mounted = useMounted();
  const p = provider(s.providerId);
  const open = mounted ? isOpenAt(s.schedule) : undefined;
  const saved = prefs.includes(s.id);

  return (
    <div ref={ref} className="relative h-full" data-svc={s.id}>
      {cite != null && <span className="cite-num">{cite}</span>}
      <div className="svc" data-hl={highlight ? "true" : undefined}>
      <Link href={`/s/${s.id}`} className="svc-body">
        <div className="svc-head">
          <Avatar name={p.name} size={40} />
          <div className="min-w-0">
            <div className="svc-title" title={cleanTitle(s.title)}>{cleanTitle(s.title)}</div>
            <div className="svc-who mt-1">
              <Meta items={[p.name, catLabel(s.category)]} />
            </div>
          </div>
          <div className="svc-price">
            {priceFrom(s) != null ? (
              <>
                <small>mulai</small>
                <b>
                  <Price value={priceFrom(s)} />
                </b>
                {priceUnit(s) && <small>/{priceUnit(s)}</small>}
              </>
            ) : (
              <Unknown>Tarif tidak disebut</Unknown>
            )}
          </div>
        </div>
        <div className="svc-meta">
          {full && (
            <span className="pill pill-warning">
              <Clock size={11} />
              Penuh hari ini
            </span>
          )}
          {!full && open === true && (
            <span className="pill pill-success">
              <Clock size={11} />
              Buka sekarang
            </span>
          )}
          {!full && open === false && (
            <span className="pill">
              <Clock size={11} />
              Tutup sekarang
            </span>
          )}
          {!full && open === null && <Unknown>Jadwal tidak disebut</Unknown>}
          {s.routeFrom && s.routeTo ? (
            <span className="pill">
              <Route size={11} />
              {areaShort(s.routeFrom)} – {areaShort(s.routeTo)}
            </span>
          ) : (
            <span className="pill">
              <MapPin size={11} />
              {s.areas.slice(0, 2).map(areaShort).join(", ")}
              {s.areas.length > 2 ? ` +${s.areas.length - 2}` : ""}
            </span>
          )}
          {s.pickup === true && (
            <span className="pill pill-brand">
              <Truck size={11} />
              Antar-jemput
            </span>
          )}
        </div>
        {!compact && (
          <div className="svc-trust">
            <Meta
              items={[
                p.verified ? (
                  <span key="v" className="inline-flex items-center gap-1">
                    <BadgeCheck size={13} className="text-[var(--success)]" /> Terverifikasi
                  </span>
                ) : null,
                p.completed > 0 ? (
                  <span key="c" className="inline-flex items-center gap-1">
                    <CheckCircle2 size={13} /> {p.completed} pekerjaan selesai
                  </span>
                ) : (
                  "Baru bergabung"
                ),
                saved ? <span key="s" className="text-[var(--success)]">Preferensimu</span> : null,
              ]}
            />
          </div>
        )}
      </Link>
      {!compact && <ServiceActions s={s} />}
      </div>
    </div>
  );
});
