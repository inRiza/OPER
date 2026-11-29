"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Megaphone, Scale, Search, SearchX, Sparkles, X } from "lucide-react";
import { areaShort, catLabel, rupiah, type CategoryCode } from "@oper/be/domain";
import { EMPTY_FILTERS, searchServices, type Filters } from "@oper/be/search";
import { parseQuery } from "@oper/agent/parse";
import { AssistantPanel } from "@/components/AssistantPanel";
import { ServiceCard } from "@/components/ServiceCard";
import { Empty, EngineChip, Sheet } from "@/components/ui";
import { useStore } from "@/lib/store";

function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const reduce = useReducedMotion();
  const { area, allServices, model, compare } = useStore();
  const q0 = params.get("q") ?? "";
  const cat0 = params.get("cat") as CategoryCode | null;
  const [text, setText] = useState(q0);
  const [filters, setFilters] = useState<Filters>(() => ({ ...(q0 ? parseQuery(q0) : EMPTY_FILTERS), ...(cat0 ? { category: cat0 } : {}), ...(params.get("open") ? { openNow: true } : {}) }));
  const [mode, setMode] = useState<"ai" | "rules" | null>(q0 ? "rules" : null);
  const [aiOpen, setAiOpen] = useState(false);
  const [seed, setSeed] = useState<string | undefined>();
  const [hl, setHl] = useState<number | null>(null);
  const cards = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setText(q0);
    if (!q0) return;
    const base = parseQuery(q0);
    setFilters({ ...base, ...(cat0 ? { category: cat0 } : {}) });
    setMode("rules");
    let alive = true;
    fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: q0, model }) })
      .then((r) => r.json())
      .then((d: { filters: Filters; mode: "ai" | "rules" }) => {
        if (!alive || !d.filters) return;
        setFilters((cur) => ({ ...d.filters, category: d.filters.category ?? cur.category }));
        setMode(d.mode);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [q0, cat0, model]);

  const results = useMemo(() => searchServices(allServices, filters, area), [allServices, filters, area]);
  const services = results.map((r) => r.service);

  const chips: { key: keyof Filters; label: string }[] = [];
  if (filters.category) chips.push({ key: "category", label: catLabel(filters.category) });
  chips.push({ key: "areas", label: `${(filters.areas.length ? filters.areas : [area]).map(areaShort).join(", ")} + sekitar` });
  if (filters.maxPrice != null) chips.push({ key: "maxPrice", label: `≤ ${rupiah(filters.maxPrice)}${filters.unit ? "/" + filters.unit : ""}` });
  if (filters.pickup) chips.push({ key: "pickup", label: "Antar-jemput" });
  if (filters.openNow) chips.push({ key: "openNow", label: "Buka sekarang" });
  if (filters.q) chips.push({ key: "q", label: `"${filters.q}"` });

  const drop = (k: keyof Filters) => {
    setFilters((f) => ({ ...f, [k]: k === "areas" ? [] : k === "openNow" || k === "isQuestion" ? false : null }));
  };

  const cite = (n: number | null) => {
    setHl(n);
    const s = n ? services[n - 1] : null;
    if (s) cards.current[s.id]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  const openAi = (q?: string) => {
    setSeed(q);
    setAiOpen(true);
  };

  const panel = <AssistantPanel key={`${q0}-${seed ?? ""}-${aiOpen}`} sources={services} context={q0 ? `"${q0}"` : "hasil ini"} onCite={cite} onClose={() => setAiOpen(false)} seed={seed} />;

  return (
    <div className="page">
      <div className="sticky top-[58px] z-20 -mx-[18px] px-[18px] lg:-mx-8 lg:px-8 pt-3 pb-2" style={{ background: "linear-gradient(180deg, var(--paper) 80%, transparent)" }}>
        <form
          className="searchbar !shadow-none"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) router.push(`/search?q=${encodeURIComponent(text.trim())}`);
          }}
        >
          <Search size={19} className="muted flex-none" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Cari jasa dengan bahasa bebas" aria-label="Cari jasa" enterKeyHint="search" autoFocus={!q0 && !cat0} />
          {text && (
            <button type="button" className="icon-btn !w-8 !h-8 !shadow-none" aria-label="Hapus" onClick={() => setText("")}>
              <X size={15} />
            </button>
          )}
        </form>
        <div className="chips mt-2.5 items-center">
          <EngineChip mode={mode} />
          <LayoutGroup>
            <AnimatePresence initial={false}>
              {chips.map((c) => (
                <motion.button layout={!reduce} key={c.key} className="chip on !min-h-[34px] !text-[12.5px]" onClick={() => drop(c.key)} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} aria-label={`Hapus filter ${c.label}`}>
                  {c.label}
                  <span className="x">
                    <X size={11} />
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </LayoutGroup>
          {!filters.pickup && (
            <button className="chip !min-h-[34px] !text-[12.5px] chip-unknown" onClick={() => setFilters((f) => ({ ...f, pickup: true }))}>
              + Antar-jemput
            </button>
          )}
          {!filters.openNow && (
            <button className="chip !min-h-[34px] !text-[12.5px] chip-unknown" onClick={() => setFilters((f) => ({ ...f, openNow: true }))}>
              + Buka sekarang
            </button>
          )}
        </div>
      </div>

      <div className="wide-grid">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3 mt-2 mb-3">
            <p className="text-[13px] muted">
              <b className="text-[var(--ink)]">{results.length}</b> jasa ditemukan
            </p>
            {results.length > 0 && (
              <button className="ai-btn lg:!hidden" onClick={() => openAi()}>
                <Sparkles size={15} /> Tanya AI
              </button>
            )}
          </div>

          {filters.isQuestion && results.length > 1 && !aiOpen && (
            <div className="suggest mb-3 fade-in">
              <span className="ai-orb !w-9 !h-9">
                <Sparkles size={16} />
              </span>
              <div className="flex-1 text-[13.5px]">
                <b>Mau dibantu bandingkan?</b>
                <div className="muted text-[12.5px]">AI menjawab dari {Math.min(10, results.length)} jasa ini, dengan sumber.</div>
              </div>
              <button className="btn btn-sm btn-ink" onClick={() => openAi(q0)}>
                Ya <ArrowRight size={14} />
              </button>
            </div>
          )}

          {results.length === 0 ? (
            <Empty icon={<SearchX size={26} />} title="Belum ada yang cocok">
              <p className="muted text-[13.5px] mt-1 mb-4">Coba hapus salah satu filter, atau posting kebutuhanmu supaya penyedia di sekitar yang menawarkan.</p>
              <Link href={`/need/new?text=${encodeURIComponent(q0)}`} className="cta">
                <span className="cta-shine" aria-hidden="true" />
                <Megaphone size={18} />
                <span>Posting kebutuhanmu</span>
              </Link>
            </Empty>
          ) : (
            <LayoutGroup>
              <motion.div className="list" layout={!reduce}>
                {results.map((r, i) => (
                  <motion.div key={r.service.id} layout={!reduce ? "position" : false} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: Math.min(i, 6) * 0.04, ease: [0.23, 1, 0.32, 1] }}>
                    <ServiceCard
                      ref={(el) => {
                        cards.current[r.service.id] = el;
                      }}
                      s={r.service}
                      cite={aiOpen && i < 10 ? i + 1 : undefined}
                      highlight={hl === i + 1}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </LayoutGroup>
          )}
        </div>

        <div className="hidden lg:block">
          <div className="ai-side">
            {aiOpen ? (
              panel
            ) : (
              <div className="h-full grid place-content-center text-center p-8 gap-3">
                <span className="ai-orb !w-14 !h-14 !rounded-2xl mx-auto">
                  <Sparkles size={24} />
                </span>
                <b className="text-[16px]">Bingung memilih?</b>
                <p className="muted text-[13.5px]">Tanya AI tentang {results.length} jasa di kiri. Setiap jawaban menunjuk kartu sumbernya.</p>
                <button className="ai-btn mx-auto" onClick={() => openAi()} disabled={!results.length}>
                  <Sparkles size={15} /> Tanya AI
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:hidden">
        <Sheet open={aiOpen} onClose={() => setAiOpen(false)} label="Tanya AI">
          <div className="h-[78dvh] flex flex-col">{panel}</div>
        </Sheet>
      </div>

      <AnimatePresence>
        {compare.length > 0 && (
          <motion.div className="tray" initial={{ y: 80, opacity: 0, x: "-50%" }} animate={{ y: 0, opacity: 1, x: "-50%" }} exit={{ y: 80, opacity: 0, x: "-50%" }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
            <Scale size={18} />
            <span className="flex-1 text-[13.5px] font-semibold">{compare.length} jasa dipilih</span>
            <Link href={`/compare?ids=${compare.join(",")}`} className={`btn btn-sm ${compare.length < 2 ? "pointer-events-none opacity-50" : ""}`} aria-disabled={compare.length < 2}>
              Bandingkan
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <SearchView />
    </Suspense>
  );
}
