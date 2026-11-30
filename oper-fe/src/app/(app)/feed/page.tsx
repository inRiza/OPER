"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarClock, CheckCircle2, Coins, HandHelping, Hourglass, MapPin, Megaphone, Plus, Route, Share2, Users } from "lucide-react";
import { CATEGORIES, areaShort, catLabel, rupiah, timeAgo, withNeighbors } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { Avatar, Empty, Meta, Unknown } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function Feed() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { needs, area, role, myProviderServices, offerHelp, offeredNeeds, toast, convs } = useStore();
  const [cat, setCat] = useState<string | null>(null);
  const [mineOnly, setMineOnly] = useState(role === "provider");
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  const myCats = useMemo(() => new Set(myProviderServices.map((s) => s.category)), [myProviderServices]);
  const reach = withNeighbors([area]);

  const list = needs
    .filter((n) => n.mine || n.areas.some((a) => reach.includes(a)))
    .filter((n) => !cat || n.category === cat)
    .filter((n) => !(role === "provider" && mineOnly) || (n.category && myCats.has(n.category)))
    .sort((a, b) => b.createdAt - a.createdAt);

  const share = async (text: string) => {
    try {
      if (navigator.share) await navigator.share({ title: "Butuh bantuan di Oper", text });
      else {
        await navigator.clipboard.writeText(text);
        toast("Teks disalin untuk grup WA");
      }
    } catch {}
  };

  return (
    <div className="page page-head">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="h1">Sekitar</h1>
          <p>Kebutuhan warga di {areaShort(area)} dan area sebelah.</p>
        </div>
        <Link href="/need/new" className="btn btn-sm btn-soft">
          <Plus size={15} /> Posting
        </Link>
      </div>

      <div className="chips mt-6">
        {role === "provider" && (
          <button className={`chip ${mineOnly ? "on" : ""}`} onClick={() => setMineOnly((v) => !v)} aria-pressed={mineOnly}>
            <HandHelping size={14} /> Yang bisa saya kerjakan
          </button>
        )}
        <button className={`chip ${!cat ? "on" : ""}`} onClick={() => setCat(null)}>
          Semua
        </button>
        {CATEGORIES.map((c) => (
          <button key={c.code} className={`chip ${cat === c.code ? "on" : ""}`} onClick={() => setCat(cat === c.code ? null : c.code)}>
            <CatIcon code={c.code} size={14} /> {c.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <Empty icon={<Megaphone size={26} />} title="Belum ada kebutuhan di sini">
            <p className="muted text-base mt-2">Coba filter lain atau posting kebutuhanmu.</p>
          </Empty>
        </div>
      ) : (
        <ul className="post-list mt-4">
          <AnimatePresence initial={false}>
            {list.map((n) => {
              const offered = offeredNeeds.includes(n.id);
              const conv = convs.find((c) => c.needId === n.id);
              const fresh = now - n.createdAt < 60_000;
              return (
                <motion.li key={n.id} layout={!reduce} className="post" data-new={fresh} initial={reduce ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
                  <Avatar name={n.author} size={40} />
                  <div className="min-w-0">
                    <div className="post-head">
                      <b>{n.author}</b>
                      {n.mine && <span className="pill pill-brand">Kamu</span>}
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
                      <button className="btn btn-sm btn-ghost" onClick={() => share(`Butuh bantuan: ${n.text}${n.budget ? ` (fee ${rupiah(n.budget)})` : ""}. Tawarkan lewat Oper: ${location.origin}/feed`)} aria-label="Bagikan">
                        <Share2 size={14} />
                      </button>
                      {role === "provider" && !n.mine && n.status === "open" && (
                        <button
                          className={offered ? "btn btn-sm" : "cta cta-sm"}
                          onClick={() => {
                            const id = offerHelp(n.id);
                            router.push(`/chat/${id}`);
                          }}
                        >
                          <HandHelping size={15} />
                          <span>{offered ? "Buka chat" : "Tawarkan bantuan"}</span>
                        </button>
                      )}
                      {n.mine && conv && (
                        <Link href="/chat" className="btn btn-sm btn-soft">
                          Lihat penawaran
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      {role === "requester" && (
        <p className="footnote mt-6">
          Kamu sedang memakai peran peminta. Ganti ke peran penyedia di <Link href="/me" className="link !text-xs">Saya</Link> untuk mencoba &quot;Tawarkan bantuan&quot;.
        </p>
      )}
    </div>
  );
}
