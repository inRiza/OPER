"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarClock, CheckCircle2, Coins, HandHelping, Hourglass, MapPin, Route, Users } from "lucide-react";
import { areaShort, catLabel, rupiah, timeAgo } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { Avatar, Meta, Unknown } from "@/components/ui";
import { useStore } from "@/lib/store";

type Need = ReturnType<typeof useStore>["needs"][number];

/** Kartu kebutuhan peminta untuk penyedia: detail singkat + Tawarkan bantuan (membuka chat). */
export function NeedPosts({ list }: { list: Need[] }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { area, offerHelp, offeredNeeds } = useStore();
  return (
    <ul className="post-list mt-3">
      <AnimatePresence initial={false}>
        {list.map((n) => {
          const offered = offeredNeeds.includes(n.id);
          return (
            <motion.li key={n.id} layout={!reduce} className="post" initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
              <Avatar name={n.author} size={40} />
              <div className="min-w-0">
                <div className="post-head">
                  <b>{n.author}</b>
                  <Meta className="muted" items={[areaShort(n.areas[0] ?? area), timeAgo(n.createdAt)]} />
                </div>
                <p className="post-text">{n.text}</p>
                <div className="post-tags">
                  <span className="pill pill-brand">
                    <CatIcon code={n.category} size={11} /> {n.category ? catLabel(n.category) : "Lainnya"}
                  </span>
                  {n.routeFrom && n.routeTo ? (
                    <span className="pill">
                      <Route size={11} /> {areaShort(n.routeFrom)} – {areaShort(n.routeTo)}
                    </span>
                  ) : (
                    <span className="pill">
                      <MapPin size={11} /> {n.areas.map(areaShort).join(", ")}
                    </span>
                  )}
                  {n.neededText ? (
                    <span className="pill">
                      <CalendarClock size={11} /> {n.neededText}
                    </span>
                  ) : (
                    <Unknown>Waktu tidak disebut</Unknown>
                  )}
                  {n.duration && (
                    <span className="pill">
                      <Hourglass size={11} /> {n.duration}
                    </span>
                  )}
                  {n.budget != null ? (
                    <span className="pill pill-success">
                      <Coins size={11} /> Fee {rupiah(n.budget)}
                    </span>
                  ) : (
                    <Unknown>Fee tidak disebut</Unknown>
                  )}
                </div>
                <div className="post-actions">
                  {n.status === "answered" || n.status === "fulfilled" ? (
                    <span className="pill pill-success">
                      <CheckCircle2 size={12} /> Sudah dapat bantuan
                    </span>
                  ) : (
                    n.offers > 0 && (
                      <span className="pill">
                        <Users size={12} /> {n.offers} penyedia menawarkan
                      </span>
                    )
                  )}
                  <span className="flex-1" />
                  {!n.mine && n.status === "open" && (
                    <button className={offered ? "btn btn-sm" : "cta cta-sm"} onClick={() => router.push(`/chat/${offerHelp(n.id)}`)}>
                      <HandHelping size={15} />
                      <span>{offered ? "Buka chat" : "Tawarkan bantuan"}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}
