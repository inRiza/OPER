"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, ListFilter, Crosshair, LoaderCircle, Map as MapIcon, MapPin, Maximize2, Megaphone, MessageSquareText, RotateCcw } from "lucide-react";
import { CATEGORIES, areaShort, catLabel, distanceKm, isOpenAt, kmText, nearestArea, rupiah, serviceLocation, type CategoryCode, type LatLng } from "@oper/be/domain";
import { publicSummary, searchServices, type Filters } from "@oper/be/search";
import { priceFrom, priceUnit, provider, type Service } from "@oper/be/seed";
import { Answer, GuardPills, RATE_LIMITED, SEP, type StreamMeta } from "@/components/AssistantPanel";
import { ResultsMap, type MapPhase, type Pin } from "@/components/ResultsMap";
import { RotatingPlaceholder } from "@/components/RotatingPlaceholder";
import { EngineChip, Meta, Unknown, cleanTitle } from "@/components/ui";
import { useStore } from "@/lib/store";
import { suggestQuestion } from "@/lib/sim";
import { ServiceActions } from "@/components/ServiceActions";
import { BrowseView } from "@/components/BrowseView";
import { NeedSearch } from "@/components/NeedSearch";
import { AgentMsg, AskProposal, AskTurn, type AskTurnData, type Hit } from "@/components/AskFlow";

type Turn =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "agent"; text: string; step: number; done: boolean; hits: Hit[]; filters: Filters | null; place: string; mode?: "ai" | "rules"; parseMode?: "ai" | "rules" | "guard"; flagged?: boolean; error?: boolean; filtered?: string[]; blocked?: string | null }
  | { id: string; role: "note"; text: string; href?: string; cta?: string }
  | AskTurnData;
type AgentTurn = Extract<Turn, { role: "agent" }>;

const STEPS = ["Memahami kebutuhan", "Memindai sekitar", "Menemukan bantuan terdekat", "Menghubungkan jalur", "Menyusun rekomendasi"];
const STEP_DONE = STEPS.length;
const T = { think: 700, scan: 1700, dropGap: 180, dropTail: 700, route: 1500 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SNAPS = [0.3, 0.52, 0.82];
const MIN_SHEET = 0.2;
const FULL_AT = 0.9;
const EXAMPLES = ["laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", "servis laptop panas", "tebengan ke jatinangor jumat", "print jilid dekat ganesha"];
const MAX_HITS = 6;
const NO_HITS: Hit[] = [];
const uid = () => Math.random().toString(36).slice(2, 9);



const needOf = (turns: Turn[], i: number) => {
  for (let j = i - 1; j >= 0; j--) {
    const t = turns[j];
    if (t.role === "user") return t.text;
  }
  return "";
};

function refine(next: Filters, prev: Filters | null): Filters {
  if (!prev || next.category || next.areas.length) return next;
  return { ...prev, maxPrice: next.maxPrice ?? prev.maxPrice, unit: next.unit ?? prev.unit, pickup: next.pickup ?? prev.pickup, openNow: next.openNow || prev.openNow, isQuestion: next.isQuestion };
}


function AgentView({ onBrowse }: { onBrowse: () => void }) {
  const params = useSearchParams();
  const router = useRouter();
  const { area, set, allServices, listedServices, catalogReady, model, myLoc, agentAsk, agentChoose, persona, allConvs, placeOrder, prefs, user } = useStore();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [gps, setGps] = useState<LatLng | null>(null);
  const [view, setView] = useState<"full" | "sheet">("full");
  const [sheet, setSheet] = useState(SNAPS[1]);
  const [dragging, setDragging] = useState(false);
  const [stageH, setStageH] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; f: number; moved: boolean } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const asked = useRef("");

  const me: LatLng = gps ?? myLoc;
  const place = gps || user?.loc ? `lokasimu (dekat ${areaShort(area)})` : areaShort(area);
  const latest = [...turns].reverse().find((t): t is AgentTurn => t.role === "agent" && t.step >= 1);
  const phase: MapPhase = !latest ? "idle" : latest.step >= 2 ? "found" : "scan";
  const hits = useMemo(() => latest?.hits ?? NO_HITS, [latest]);
  const pins: Pin[] = useMemo(() => hits.map((h) => ({ n: h.n, id: h.service.id, lat: h.loc.lat, lng: h.loc.lng, title: cleanTitle(h.service.title) })), [hits]);


  const status =
    latest && !latest.done
      ? latest.step === 1
        ? `Memindai sekitar ${latest.place}…`
        : latest.step === 2
          ? latest.hits.length
            ? `${latest.hits.length} bantuan ditemukan`
            : "Belum ada yang cocok"
          : latest.step === 3
            ? "Menghubungkan jalur…"
            : null
      : null;


  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns]);

  const patchAsk = (id: string, p: Partial<AskTurnData>) => setTurns((ts) => ts.map((t) => (t.id === id && t.role === "ask" ? { ...t, ...p } : t)));
  const patch = (id: string, p: Partial<AgentTurn>) => setTurns((ts) => ts.map((t) => (t.id === id && t.role === "agent" ? { ...t, ...p } : t)));

  const prefProviders = useMemo(() => new Set(allServices.filter((x) => prefs.includes(x.id)).map((x) => x.providerId)), [allServices, prefs]);
  // Profil kebutuhan dari pendaftaran: dipakai sebagai preferensi urutan (setara km), bukan penyaring.
  const interests = user?.interests;
  const pickupPref = user?.pickupPref ?? null;
  const needsNote = user?.note ?? null;
  const prefBoost = useCallback(
    (x: Service) => (prefs.includes(x.id) ? 0.6 : prefProviders.has(x.providerId) ? 0.3 : 0) + (pickupPref === true && x.pickup === true ? 0.25 : 0) + (interests?.includes(x.category) ? 0.15 : 0),
    [prefs, prefProviders, pickupPref, interests],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      const prev = [...turns].reverse().find((t): t is AgentTurn => t.role === "agent" && !!t.filters);
      const history = turns.flatMap((t): { role: "user" | "assistant"; content: string }[] => (t.role === "user" ? [{ role: "user", content: t.text }] : t.role === "agent" && t.text && !t.error ? [{ role: "assistant", content: t.text }] : []));
      const aid = uid();
      setTurns((ts) => [...ts, { id: uid(), role: "user", text }, { id: aid, role: "agent", text: "", step: 0, done: false, hits: [], filters: null, place }]);
      setInput("");
      setBusy(true);
      setActive(null);
      setView("sheet");
      setSheet(SNAPS[0]);

      const t0 = Date.now();
      // Filter hanya dari server (Gemini; mesin aturan hanya bila AGENT_FALLBACK=true di server). Tanpa tebakan aturan di klien.
      let filters: Filters | null = null;
      let parseMode: "ai" | "rules" | "guard" = "ai";
      let aiErr: string | null = null;
      try {
        const r = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, model }) });
        const d = (await r.json()) as { filters?: Filters; mode?: "ai" | "rules" | "guard"; error?: string };
        if (r.ok && d.filters) {
          filters = d.filters;
          parseMode = d.mode ?? "ai";
        } else aiErr = r.status === 429 ? RATE_LIMITED : (d.error ?? "Agen AI belum bisa dipakai. Coba lagi sebentar.");
      } catch {
        aiErr = "Tidak tersambung ke server agen. Periksa koneksi lalu coba lagi.";
      }
      if (aiErr || !filters) {
        patch(aid, { text: aiErr ?? "Agen AI belum bisa dipakai.", error: true, step: STEP_DONE, done: true });
        setBusy(false);
        return;
      }
      filters = refine(filters, prev?.filters ?? null);
      await sleep(Math.max(0, T.think - (Date.now() - t0)));
      patch(aid, { step: 1, filters, parseMode });

      const top: Hit[] = searchServices(listedServices, filters, area)
        .map((r) => {
          const loc = serviceLocation(r.service);
          return { service: r.service, loc, km: distanceKm(me, loc), n: 0 };
        })
        .sort((a, b) => a.km - prefBoost(a.service) - (b.km - prefBoost(b.service)))
        .slice(0, MAX_HITS)
        .map((h, i) => ({ ...h, n: i + 1 }));
      await sleep(T.scan);
      patch(aid, { step: 2, hits: top });
      if (top.length) {
        await sleep(top.length * T.dropGap + T.dropTail);
        patch(aid, { step: 3 });
        await sleep(T.route);
      }
      patch(aid, { step: 4 });
      setSheet(SNAPS[1]);

      try {
        const sources = top.map((h) => ({ ...publicSummary(h.service), n: h.n, id: h.service.id, distance_km: h.km, preferred: prefs.includes(h.service.id) }));
        const res = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history, sources, place, model, profile: { interests: interests ?? [], pickupPref, note: needsNote } }) });
        if (res.status === 429) {
          patch(aid, { text: RATE_LIMITED, error: true });
          return;
        }
        if (!res.ok || !res.body) throw new Error(String(res.status));
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          patch(aid, { text: acc.split(SEP)[0] });
        }
        const tail = acc.split(SEP)[1];
        if (tail) {
          const fin = JSON.parse(tail) as StreamMeta;
          patch(aid, { text: fin.text, flagged: fin.flagged, mode: fin.mode, filtered: fin.filtered, blocked: fin.blocked, error: fin.error });
        }
      } catch {
        patch(aid, { text: top.length ? `Ketemu ${top.length} jasa di sekitar ${place}. Agen sedang tidak tersedia, tapi hasilnya sudah ada di peta.` : `Belum ada jasa yang cocok di sekitar ${place}.`, error: true });
      } finally {
        patch(aid, { step: STEP_DONE, done: true });
        setBusy(false);
      }
    },
    [busy, turns, place, model, listedServices, area, me, prefs, prefBoost, interests, pickupPref, needsNote],
  );

  useEffect(() => {
    const q = params.get("q");
    const open = params.get("open");
    const first = q ?? (open ? "Jasa terdekat yang buka sekarang" : null);
    const key = params.toString();
    // Tunggu katalog dari server supaya jasa yang baru terbit ikut dicari.
    if (first && catalogReady && asked.current !== key) {
      asked.current = key;
      send(first);
      router.replace("/search", { scroll: false });
    }
  }, [params, send, router, catalogReady]);

  const confirmOrder = (h: Hit, convId: string, quoteId: string) => {
    const q = allConvs.find((c) => c.id === convId)?.quotes.find((x) => x.id === quoteId);
    const oid = placeOrder(h.service.id, { convId, price: q?.price ?? null, unit: q?.unit ?? null, accepted: true });
    if (!oid) return;
    const name = provider(h.service.providerId).name;
    setTurns((ts) => [...ts, { id: uid(), role: "note", text: `Pesanan ke **${name}** [${h.n}] sudah dibuat. Status dan perjalanannya bisa dipantau di halaman pesanan; kalau ada pertanyaan soal pesanan ini, pakai Bantuan agen di sana.`, href: `/order/${oid}`, cta: "Pantau pesanan" }]);
  };

  const useGps = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const p = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setGps(p);
        set("area", nearestArea(p));
      },
      () => {},
      { enableHighAccuracy: false, timeout: 8000 },
    );
  };

  const pickPin = (n: number) => {
    setActive(n);
    document.querySelector(`[data-hit="${n}"]`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const list = hits.length > 0 && (
    <ol className="grid gap-2">
      {hits.map((h) => (
        <HitRow key={h.service.id} h={h} on={active === h.n} onHover={setActive} />
      ))}
    </ol>
  );

  const mapNeeded = !!latest;
  const sheetView = view === "sheet" && mapNeeded;

  useEffect(() => {
    if (!stage.current) return;
    const ro = new ResizeObserver(([e]) => setStageH(e.contentRect.height));
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  const toFull = () => setView("full");
  const toMap = () => {
    setView("sheet");
    setSheet(SNAPS[1]);
  };
  const stepUp = () => {
    const next = SNAPS.find((x) => x > sheet + 0.02);
    if (next) setSheet(next);
    else toFull();
  };
  const onDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, f: sheet, moved: false };
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || !stageH) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 4) d.moved = true;
    if (d.moved) setSheet(Math.min(0.97, Math.max(MIN_SHEET, d.f - dy / stageH)));
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;
    if (!d.moved) return stepUp();
    if (sheet >= FULL_AT) return toFull();
    setSheet((f) => SNAPS.reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a)));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowUp") {
      e.preventDefault();
      stepUp();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const prev = [...SNAPS].reverse().find((x) => x < sheet - 0.02);
      if (prev) setSheet(prev);
    }
  };

  const mapProps = { user: me, pins, phase, routes: !!latest && latest.step >= 3, active, onPick: pickPin };
  const statusChip = status && (
    <span className="map-status" key={status}>
      {phase === "scan" && <span className="live-dot" />}
      {status}
    </span>
  );
  const miniMap = mapNeeded && (
    <div className="mini-map">
      <ResultsMap {...mapProps} />
      {statusChip}
      <button type="button" className="mini-map-open" onClick={toMap}>
        <Maximize2 size={14} /> Buka peta
      </button>
    </div>
  );

  return (
    <div className={`page agent-stage ${sheetView ? "is-sheet" : "is-full"}`} ref={stage}>
      {sheetView && (
        <div className="stage-map">
          <ResultsMap {...mapProps} inset={Math.round(sheet * stageH)} />
          {statusChip}
        </div>
      )}

      <section className={`agent-sheet wa-panel${dragging ? " dragging" : ""}`} style={sheetView ? { height: `${sheet * 100}%` } : undefined} aria-label="Chat dengan Agen Cari">
        {sheetView ? (
          <div className="sheet-grip" role="button" tabIndex={0} aria-label="Perbesar chat" title="Ketuk untuk memperbesar, ketuk dua kali untuk chat penuh" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onDoubleClick={toFull} onKeyDown={onKey}>
            <span />
          </div>
        ) : (
          <header className="wa-head">
            <span className="msg-avatar !m-0" aria-hidden="true">
              <MessageSquareText size={15} />
            </span>
            <div className="min-w-0 flex-1">
              <b className="block text-md">Agen Cari</b>
              <span className="text-xs muted">{busy ? "sedang mencari…" : `di sekitar ${place}`}</span>
            </div>
            <button type="button" className="btn btn-sm" onClick={onBrowse} title="Telusuri manual dengan filter">
              <ListFilter size={15} /> Telusuri
            </button>
            {mapNeeded && (
              <button type="button" className="icon-btn" onClick={toMap} aria-label="Tampilkan peta penuh" title="Tampilkan peta penuh">
                <MapIcon size={17} />
              </button>
            )}
            {turns.length > 0 && (
              <button type="button" className="icon-btn" onClick={() => (setTurns([]), setActive(null), setView("full"))} aria-label="Mulai percakapan baru" title="Percakapan baru" disabled={busy}>
                <RotateCcw size={16} />
              </button>
            )}
          </header>
        )}

        <div className="agent-thread wa-body">
          {turns.length === 0 && (
            <div className="agent-empty">
              <h1 className="h2">Apa yang kamu butuhkan?</h1>
              <p className="muted text-sm mt-1">Ceritakan dengan bahasa sendiri. Agen mencari penyedia yang cocok, lalu menandai yang paling dekat di peta.</p>
              <LocationRow place={place} gps={!!gps} onGps={useGps} />
              <p className="label mt-4 mb-2">Contoh</p>
              <div className="chips-wrap">
                {EXAMPLES.map((e) => (
                  <button key={e} className="chip chip-sm" onClick={() => send(e)}>
                    {e}
                  </button>
                ))}
              </div>
            </div>
          )}

          {turns.map((t, ti) =>
            t.role === "user" ? (
              <div key={t.id} className="msg-row out fade-in">
                <div className="msg-bubble out">{t.text}</div>
                <span className="msg-avatar me" aria-hidden="true">
                  {persona.name.slice(0, 1)}
                </span>
              </div>
            ) : t.role === "note" ? (
              <AgentMsg key={t.id}>
                <div className="ai-a">
                  <Answer text={t.text} cites={hits.map((h) => h.service)} onCite={pickPin} active={active} />
                </div>
                {t.href && (
                  <Link href={t.href} className="cta cta-sm w-fit">
                    <MapPin size={15} />
                    <span>{t.cta ?? "Buka"}</span>
                  </Link>
                )}
              </AgentMsg>
            ) : t.role === "ask" ? (
              <AskTurn
                key={t.id}
                ask={t}
                hits={turns.find((x): x is AgentTurn => x.id === t.from && x.role === "agent")?.hits ?? NO_HITS}
                active={active}
                onHover={setActive}
                onPick={(n) => patchAsk(t.id, { pending: n })}
                onCancel={() => patchAsk(t.id, { pending: null })}
                onConfirm={(n, quoteId) => {
                  const it = t.items.find((x) => x.n === n)!;
                  agentChoose(it.convId, quoteId, t.items.filter((x) => x.n !== n).map((x) => x.convId));
                  patchAsk(t.id, { chosen: n, pending: null });
                  const h = turns.find((x): x is AgentTurn => x.id === t.from && x.role === "agent")?.hits.find((x) => x.n === n);
                  if (h) confirmOrder(h, it.convId, quoteId);
                }}
              />
            ) : (
              <AgentMsg key={t.id} meta={t.done ? <EngineChip mode={t.error ? null : (t.mode ?? null)} /> : null}>
                {!t.done ? (
                  <ol className="agent-steps">
                    {STEPS.map((s, i) => (
                      <li key={s} data-state={i < t.step ? "done" : i === t.step ? "current" : "next"}>
                        {i < t.step ? <Check size={14} /> : i === t.step ? <LoaderCircle size={14} className="spin" /> : <span className="dot" />}
                        {i === 1 ? `${s} ${t.place}` : i === 2 && i < t.step ? `Menemukan ${t.hits.length} bantuan terdekat` : s}
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-xs muted">
                    <Meta items={[t.parseMode === "guard" ? null : t.parseMode === "rules" ? "filter: mesin aturan" : "filter: Gemini", `${t.hits.length} hasil di sekitar ${t.place}`, t.filters?.category ? catLabel(t.filters.category) : null, t.filters?.maxPrice ? `≤ ${rupiah(t.filters.maxPrice)}` : null, t.filters?.pickup ? "antar-jemput" : null]} />
                  </p>
                )}
                {t.text && (
                  <div className="ai-a">
                    <Answer text={t.text} cites={t.hits.map((h) => h.service)} onCite={pickPin} active={active} />
                  </div>
                )}
                {(t.flagged || t.blocked || !!t.filtered?.length) && (
                  <div className="flex flex-wrap gap-2">
                    <GuardPills flagged={t.flagged} filtered={t.filtered} blocked={t.blocked} />
                  </div>
                )}
                {view === "full" && t === latest && miniMap}
                {t === latest && t.step >= 2 && list}

                {t.done && (
                  <div className="flex flex-wrap gap-2">
                    {t.hits.length === 0 && !t.blocked && (
                      <Link href={`/need/new?text=${encodeURIComponent(needOf(turns, ti))}`} className="btn btn-sm btn-soft">
                        <Megaphone size={14} /> Posting kebutuhan
                      </Link>
                    )}
                  </div>
                )}

                {t.done && t.hits.length > 0 && !t.blocked && !turns.some((x) => x.role === "ask" && x.from === t.id) && (
                  <AskProposal
                    key={`ask-${t.id}`}
                    hits={t.hits}
                    initial={suggestQuestion(needOf(turns, ti), t.place, t.filters?.pickup ?? null)}
                    category={t.filters?.category ?? null}
                    onHover={setActive}
                    onAsk={(ns, q) => {
                      const items = ns.map((n) => t.hits.find((h) => h.n === n)!);
                      const res = agentAsk(items.map((h) => h.service.id), q);
                      setTurns((ts) => [...ts, { id: uid(), role: "ask", from: t.id, at: res.at, question: q, items: res.items.map((x, i) => ({ ...x, n: items[i].n })), pending: null, chosen: null }]);
                    }}
                  />
                )}
              </AgentMsg>
            ),
          )}
          <div ref={end} />
        </div>

        <form
          className="agent-composer wa-compose"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <span className="ph-wrap">
            <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Apa yang kamu butuhkan?" enterKeyHint="send" />
            <RotatingPlaceholder show={!input} />
          </span>
          <button className="send-btn" disabled={!input.trim() || busy} aria-label="Kirim">
            <ArrowUp size={18} />
          </button>
        </form>
      </section>
    </div>
  );
}


function LocationRow({ place, gps, onGps }: { place: string; gps: boolean; onGps: () => void }) {
  return (
    <div className="panel mt-4 px-4 py-3 flex items-center gap-3 text-sm">
      <MapPin size={16} className="muted flex-none" />
      <span className="flex-1 min-w-0">
        Mencari dari <b>{place}</b>
        {!gps && <span className="muted"> (titik tengah area)</span>}
      </span>
      {!gps && (
        <button className="btn btn-sm" onClick={onGps}>
          <Crosshair size={14} /> Pakai GPS
        </button>
      )}
    </div>
  );
}

function HitRow({ h, on, onHover }: { h: Hit; on: boolean; onHover: (n: number | null) => void }) {
  const { prefs } = useStore();
  const s = h.service;
  const p = provider(s.providerId);
  const price = priceFrom(s);
  const open = isOpenAt(s.schedule);
  return (
    <li data-hit={h.n} className="hit-card" data-on={on} onMouseEnter={() => onHover(h.n)}>
      <Link href={`/s/${s.id}`} className="hit" onFocus={() => onHover(h.n)}>
        <span className="hit-n">{h.n}</span>
        <span className="min-w-0">
          <span className="hit-title">{cleanTitle(s.title)}</span>
          <span className="hit-sub">
            <Meta items={[p.name, kmText(h.km), open === true ? "buka" : open === false ? "tutup" : null, prefs.includes(s.id) ? <span key="p" className="text-[var(--success)]">preferensimu</span> : null]} />
          </span>
        </span>
        <span className="hit-price">
          {price != null ? (
            <>
              <b>{rupiah(price)}</b>
              {priceUnit(s) && <small>/{priceUnit(s)}</small>}
            </>
          ) : (
            <Unknown>Tarif ?</Unknown>
          )}
        </span>
      </Link>
      <ServiceActions s={s} />
    </li>
  );
}

function SearchModes() {
  const params = useSearchParams();
  const router = useRouter();
  // Kategori dari Beranda (?cat=) membuka daftar terfilter, bukan Agen Cari. Agen hanya untuk kalimat (?q=).
  const fromLink = !!(params.get("q") || params.get("open"));
  const catParam = params.get("cat");
  const initialCat = CATEGORIES.some((c) => c.code === catParam) ? (catParam as CategoryCode) : null;
  const [mode, setMode] = useState<"browse" | "agent">(fromLink ? "agent" : "browse");
  const [seen, setSeen] = useState(fromLink);
  if (fromLink !== seen) {
    setSeen(fromLink);
    if (fromLink) setMode("agent");
  }
  if (mode === "agent") return <AgentView onBrowse={() => setMode("browse")} />;
  return (
    <div className="page page-browse">
      <BrowseView
        key={initialCat ?? ""}
        initialCat={initialCat}
        onAgent={(q) => {
          if (q.trim()) router.replace(`/search?q=${encodeURIComponent(q.trim())}`, { scroll: false });
          setMode("agent");
        }}
      />
    </div>
  );
}

export default function Page() {
  const { role } = useStore();
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      {role === "provider" ? <NeedSearch /> : <SearchModes />}
    </Suspense>
  );
}
