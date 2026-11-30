"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Check, Clock, MapPin, Plus, Route, Truck } from "lucide-react";
import { areaShort, catLabel, isNeighborOnly, isOpenAt } from "@oper/be/domain";
import { priceFrom, priceUnit, provider, type Service } from "@oper/be/seed";
import { useStore } from "@/lib/store";
import { Avatar, Meta, Price, TrustBadges, Unknown, cleanTitle } from "./ui";

type Props = { s: Service; cite?: number; highlight?: boolean; compact?: boolean };

export const ServiceCard = forwardRef<HTMLDivElement, Props>(function ServiceCard({ s, cite, highlight, compact }, ref) {
  const { area, compare, toggleCompare, toast } = useStore();
  const p = provider(s.providerId);
  const open = isOpenAt(s.schedule);
  const inCompare = compare.includes(s.id);
  const neighbor = isNeighborOnly(s.areas, area);

  return (
    <div ref={ref} className="relative h-full" data-svc={s.id}>
      {cite != null && <span className="cite-num">{cite}</span>}
      <Link href={`/s/${s.id}`} className="svc" data-hl={highlight ? "true" : undefined}>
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
          {open === true && (
            <span className="pill pill-success">
              <Clock size={11} />
              Buka sekarang
            </span>
          )}
          {open === false && (
            <span className="pill">
              <Clock size={11} />
              Tutup sekarang
            </span>
          )}
          {open === null && <Unknown>Jadwal tidak disebut</Unknown>}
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
          {neighbor && <span className="pill pill-info">area sebelah</span>}
          {s.pickup === true && (
            <span className="pill pill-brand">
              <Truck size={11} />
              Antar-jemput
            </span>
          )}
        </div>
        {!compact && (
          <div className="svc-foot">
            <TrustBadges p={p} compact />
            <span className="w-[1px]" />
          </div>
        )}
      </Link>
      {!compact && (
        <button
          className={`btn btn-sm absolute right-4 bottom-4 ${inCompare ? "btn-soft" : ""}`}
          onClick={() => {
            if (!inCompare && compare.length >= 4) return toast("Maksimal 4 jasa untuk dibandingkan");
            toggleCompare(s.id);
          }}
          aria-pressed={inCompare}
        >
          {inCompare ? <Check size={14} /> : <Plus size={14} />}
          {inCompare ? "Dibandingkan" : "Bandingkan"}
        </button>
      )}
    </div>
  );
});
