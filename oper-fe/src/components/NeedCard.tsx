"use client";

import { ClipboardList } from "lucide-react";
import { areaShort, catLabel, rupiah } from "@oper/be/domain";
import type { NeedCard } from "@oper/agent/parse";
import { Unknown } from "./ui";

export function NeedCardView({ card, side }: { card: NeedCard; side: "in" | "out" }) {
  return (
    <div className={`kcard kcard-need ${side}`}>
      <div className="kcard-head">
        <ClipboardList size={14} /> Kartu kebutuhan
      </div>
      <div className="kcard-body">
        <p className="text-[14px] font-semibold leading-snug">{card.text}</p>
        <div className="kv">
          <span>Kategori</span>
          {card.category ? <b>{catLabel(card.category)}</b> : <Unknown />}
        </div>
        <div className="kv">
          <span>Di mana</span>
          {card.routeFrom && card.routeTo ? <b>{areaShort(card.routeFrom)} → {areaShort(card.routeTo)}</b> : card.areas.length ? <b>{card.areas.map(areaShort).join(", ")}</b> : <Unknown />}
        </div>
        <div className="kv">
          <span>Kapan</span>
          {card.neededText ? <b>{card.neededText}</b> : <Unknown />}
        </div>
        <div className="kv">
          <span>Durasi</span>
          {card.duration ? <b>{card.duration}</b> : <Unknown />}
        </div>
        <div className="kv">
          <span>Budget</span>
          {card.budget != null ? <b className="tabular">{rupiah(card.budget)}</b> : <Unknown />}
        </div>
      </div>
    </div>
  );
}
