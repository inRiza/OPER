"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, Check, Crosshair, LoaderCircle, Map as MapIcon, MapPin, Maximize2, Megaphone, MessageCircle, MessageSquareText, RotateCcw, Scale } from "lucide-react";
import { AREA_CENTER, areaShort, catLabel, distanceKm, isOpenAt, kmText, nearestArea, rupiah, serviceLocation, type LatLng } from "@oper/be/domain";
import { publicSummary, searchServices, type Filters } from "@oper/be/search";
import { priceFrom, priceUnit, provider, type Service } from "@oper/be/seed";
import { parseQuery } from "@oper/agent/parse";
import { Answer, SEP } from "@/components/AssistantPanel";
import { ResultsMap, roadPath, type MapPhase, type Pin, type Track } from "@/components/ResultsMap";
import { RotatingPlaceholder } from "@/components/RotatingPlaceholder";
import { EngineChip, Meta, Unknown, cleanTitle } from "@/components/ui";
import { useStore } from "@/lib/store";
import { suggestQuestion } from "@/lib/sim";
import { AgentMsg, AskProposal, AskTurn, type AskTurnData, type Hit } from "@/components/AskFlow";

/** Pelacakan penyedia menuju pengguna (SIMULASI: perjalanan dipercepat untuk demo). */
type TrackTurn = { id: string; role: "track"; n: number; name: string; convId: string; verb: string; path: [number, number][]; km: number; eta: number; start: number; dur: number };
type Turn =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "agent"; text: string; step: number; done: boolean; hits: Hit[]; filters: Filters | null; place: string; mode?: "ai" | "rules"; flagged?: boolean; error?: boolean }
  | { id: string; role: "note"; text: string }
  | AskTurnData
  | TrackTurn;
type AgentTurn = Extract<Turn, { role: "agent" }>;

const STEPS = ["Memahami kebutuhan", "Memindai sekitar", "Menemukan bantuan terdekat", "Menghubungkan jalur", "Menyusun rekomendasi"];
const STEP_DONE = STEPS.length;
// Durasi animasi (ms). Pencarian sebenarnya instan; jeda ini supaya prosesnya terbaca.
const T = { think: 700, scan: 1700, dropGap: 180, dropTail: 700, route: 1500 };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// Titik tempel sheet (pecahan tinggi layar). Tarik/ketuk melewati titik teratas → chat penuh.
const SNAPS = [0.3, 0.52, 0.82];
const MIN_SHEET = 0.2;
const FULL_AT = 0.9;
const EXAMPLES = ["laundry antar jemput di bawah 8rb/kg", "angkut lemari sabtu pagi", "servis laptop panas", "tebengan ke jatinangor jumat", "print jilid dekat ganesha"];
const MAX_HITS = 6;
const NO_HITS: Hit[] = [];
const uid = () => Math.random().toString(36).slice(2, 9);


/** Jasa yang penyedianya datang ke pengguna → bisa dilacak di peta. */
const comesToUser = (s: Service) => s.pickup === true || ["jastip", "angkut", "tebengan"].includes(s.category);
const verbFor = (s: Service) => ({ laundry: "untuk menjemput cucianmu", jastip: "untuk mengantar titipanmu", angkut: "untuk mengangkut barangmu", tebengan: "untuk menjemputmu" })[s.category as string] ?? "menuju lokasimu";

/** Teks kebutuhan = pesan pengguna terakhir sebelum giliran ke-i. */
const needOf = (turns: Turn[], i: number) => {
  for (let j = i - 1; j >= 0; j--) {
    const t = turns[j];
    if (t.role === "user") return t.text;
  }
  return "";
};

/** Gabungkan kueri lanjutan ("yang antar jemput aja") dengan pencarian sebelumnya. */
function refine(next: Filters, prev: Filters | null): Filters {
  if (!prev || next.category || next.areas.length) return next;
  return { ...prev, maxPrice: next.maxPrice ?? prev.maxPrice, unit: next.unit ?? prev.unit, pickup: next.pickup ?? prev.pickup, openNow: next.openNow || prev.openNow, isQuestion: next.isQuestion };
}

function pathKm(path: [number, number][]) {
  let km = 0;
  for (let i = 1; i < path.length; i++) km += distanceKm({ lat: path[i - 1][0], lng: path[i - 1][1] }, { lat: path[i][0], lng: path[i][1] });
  return km;
}

/** Titik di jalur setelah menempuh pecahan `p` dari total panjang. */
function pointAt(path: [number, number][], p: number): LatLng {
  if (path.length < 2 || p <= 0) return { lat: path[0][0], lng: path[0][1] };
  const segs: number[] = [];
  for (let i = 1; i < path.length; i++) segs.push(distanceKm({ lat: path[i - 1][0], lng: path[i - 1][1] }, { lat: path[i][0], lng: path[i][1] }));
  let left = segs.reduce((a, b) => a + b, 0) * Math.min(1, p);
  for (let i = 0; i < segs.length; i++) {
    if (left <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? Math.min(1, left / segs[i]) : 1;
      return { lat: path[i][0] + (path[i + 1][0] - path[i][0]) * k, lng: path[i][1] + (path[i + 1][1] - path[i][1]) * k };
    }
    left -= segs[i];
  }
  const last = path[path.length - 1];
  return { lat: last[0], lng: last[1] };
}

const progressOf = (t: TrackTurn, now: number) => Math.min(1, Math.max(0, (now - t.start) / t.dur));

function AgentView() {
  const params = useSearchParams();
  const router = useRouter();
  const { area, set, allServices, model, theme, agentAsk, agentChoose, persona } = useStore();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [gps, setGps] = useState<LatLng | null>(null);
  const [now, setNow] = useState(() => Date.now());
  // Tampilan: "full" = chat penuh (default, peta kecil di dalam chat); "sheet" = peta penuh + chat sebagai sheet.
  const [view, setView] = useState<"full" | "sheet">("full");
  const [sheet, setSheet] = useState(SNAPS[1]);
  const [dragging, setDragging] = useState(false);
  const [stageH, setStageH] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; f: number; moved: boolean } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const asked = useRef("");

  const me: LatLng = gps ?? AREA_CENTER[area];
  const place = gps ? `lokasimu (dekat ${areaShort(area)})` : areaShort(area);
  const latest = [...turns].reverse().find((t): t is AgentTurn => t.role === "agent" && t.step >= 1);
  const trackTurn = [...turns].reverse().find((t): t is TrackTurn => t.role === "track");
  const phase: MapPhase = !latest ? "idle" : latest.step >= 2 ? "found" : "scan";
  const hits = useMemo(() => latest?.hits ?? NO_HITS, [latest]);
  const pins: Pin[] = useMemo(() => (trackTurn ? [] : hits.map((h) => ({ n: h.n, id: h.service.id, lat: h.loc.lat, lng: h.loc.lng, title: cleanTitle(h.service.title) }))), [hits, trackTurn]);

  const tp = trackTurn ? progressOf(trackTurn, now) : 0;
  const track: Track | null = useMemo(() => {
    if (!trackTurn) return null;
    const left = Math.max(0, Math.ceil(trackTurn.eta * (1 - tp)));
    return { path: trackTurn.path, pos: pointAt(trackTurn.path, tp), arrived: tp >= 1, label: tp >= 1 ? `${trackTurn.name} sudah sampai` : `${trackTurn.name}, ±${left} mnt` };
  }, [trackTurn, tp]);

  const status = trackTurn
    ? tp >= 1
      ? `${trackTurn.name} sudah sampai`
      : `${trackTurn.name} menuju lokasimu`
    : latest && !latest.done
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

  // Jam untuk animasi pelacakan
  const tracking = !!trackTurn && tp < 1;
  useEffect(() => {
    if (!tracking) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [tracking]);

  const milestone = tp >= 1 ? 3 : tp >= 0.85 ? 2 : tp >= 0.5 ? 1 : 0;
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, milestone]);

  const patchAsk = (id: string, p: Partial<AskTurnData>) => setTurns((ts) => ts.map((t) => (t.id === id && t.role === "ask" ? { ...t, ...p } : t)));
  const patch = (id: string, p: Partial<AgentTurn>) => setTurns((ts) => ts.map((t) => (t.id === id && t.role === "agent" ? { ...t, ...p } : t)));

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      const prev = [...turns].reverse().find((t): t is AgentTurn => t.role === "agent" && !!t.filters);
      const history = turns.flatMap((t): { role: "user" | "assistant"; content: string }[] => (t.role === "user" ? [{ role: "user", content: t.text }] : t.role === "agent" && t.text && !t.error ? [{ role: "assistant", content: t.text }] : []));
      const aid = uid();
      setTurns((ts) => [...ts.filter((x) => x.role !== "track"), { id: uid(), role: "user", text }, { id: aid, role: "agent", text: "", step: 0, done: false, hits: [], filters: null, place }]);
      setInput("");
      setBusy(true);
      setActive(null);
      setView("sheet");
      setSheet(SNAPS[0]);

      // 1. Memahami kebutuhan (AI → filter; jatuh ke parser aturan bila gagal)
      const t0 = Date.now();
      let filters = parseQuery(text);
      try {
        const r = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: text, model }) });
        const d = (await r.json()) as { filters?: Filters };
        if (d.filters) filters = d.filters;
      } catch {}
      filters = refine(filters, prev?.filters ?? null);
      await sleep(Math.max(0, T.think - (Date.now() - t0)));
      patch(aid, { step: 1, filters });

      // 2. Cari + urutkan dari yang terdekat (lokasi = MOCK, lihat serviceLocation)
      const top: Hit[] = searchServices(allServices, filters, area)
        .map((r) => {
          const loc = serviceLocation(r.service);
          return { service: r.service, loc, km: distanceKm(me, loc), n: 0 };
        })
        .sort((a, b) => a.km - b.km)
        .slice(0, MAX_HITS)
        .map((h, i) => ({ ...h, n: i + 1 }));
      // Radar memindai → pin muncul satu per satu → jalur jalan tergambar
      await sleep(T.scan);
      patch(aid, { step: 2, hits: top });
      if (top.length) {
        await sleep(top.length * T.dropGap + T.dropTail);
        patch(aid, { step: 3 });
        await sleep(T.route);
      }
      patch(aid, { step: 4 });
      setSheet(SNAPS[1]);

      // Agen menyusun rekomendasi (streaming, berkutipan [n] = nomor pin)
      try {
        const sources = top.map((h) => ({ ...publicSummary(h.service), n: h.n, id: h.service.id, distance_km: h.km }));
        const res = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text, history, sources, place, model }) });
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
          const fin = JSON.parse(tail) as { text: string; flagged: boolean; mode: "ai" | "rules" };
          patch(aid, { text: fin.text, flagged: fin.flagged, mode: fin.mode });
        }
      } catch {
        patch(aid, { text: top.length ? `Ketemu ${top.length} jasa di sekitar ${place}. Agen sedang tidak tersedia, tapi hasilnya sudah ada di peta.` : `Belum ada jasa yang cocok di sekitar ${place}.`, error: true });
      } finally {
        patch(aid, { step: STEP_DONE, done: true });
        setBusy(false);
      }
    },
    [busy, turns, place, model, allServices, area, me],
  );

  // Kiriman dari beranda: ?q= (search bar), ?cat= (ikon kategori), ?open=1
  useEffect(() => {
    const q = params.get("q");
    const cat = params.get("cat");
    const open = params.get("open");
    const first = q ?? (cat ? `Cari ${catLabel(cat).toLowerCase()} terdekat` : open ? "Jasa terdekat yang buka sekarang" : null);
    const key = params.toString();
    if (first && asked.current !== key) {
      asked.current = key;
      send(first);
      router.replace("/search", { scroll: false });
    }
  }, [params, send, router]);

  /** Setelah pengguna mengonfirmasi penyedia: lacak bila penyedia datang ke pengguna. */
  const startTracking = async (h: Hit, convId: string) => {
    const s = h.service;
    const name = provider(s.providerId).name;
    if (!comesToUser(s)) {
      setTurns((ts) => [...ts, { id: uid(), role: "note", text: `**${name}** [${h.n}] tidak antar-jemput, jadi barang/kebutuhannya dibawa ke lokasi penyedia, sekitar ${kmText(h.km)} dari ${place}. Detail alamat bisa ditanyakan lewat chat.` }]);
      return;
    }
    const road = await roadPath(h.loc, me);
    const path: [number, number][] = road ?? [
      [h.loc.lat, h.loc.lng],
      [me.lat, me.lng],
    ];
    const km = pathKm(path);
    const eta = Math.max(3, Math.round((km / 18) * 60));
    const dur = Math.min(45000, Math.max(20000, eta * 3500));
    const start = Date.now();
    setNow(start);
    setView("sheet");
    setSheet(SNAPS[0]);
    setTurns((ts) => [...ts, { id: uid(), role: "track", n: h.n, name, convId, verb: verbFor(s), path, km, eta, start, dur }]);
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

  const mapNeeded = !!latest || !!trackTurn;
  const sheetView = view === "sheet" && mapNeeded;

  // Ukuran layar peta (untuk menghitung area yang tertutup sheet)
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
  // Ketuk pegangan: naik satu tingkat; di tingkat teratas → chat penuh. Ketuk dua kali → langsung penuh.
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

  const mapProps = { user: me, pins, phase: trackTurn ? ("found" as const) : phase, routes: !trackTurn && !!latest && latest.step >= 3, active, onPick: pickPin, dark: theme === "dark", track };
  const statusChip = status && (
    <span className="map-status" key={status}>
      {(phase === "scan" || tracking) && <span className="live-dot" />}
      {status}
    </span>
  );
  // Peta kecil di dalam chat (tampilan chat penuh); tombolnya membuka kembali peta penuh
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
              <span className="text-xs muted">{busy ? "sedang mencari…" : tracking ? "melacak perjalanan" : `di sekitar ${place}`}</span>
            </div>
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
              </AgentMsg>
            ) : t.role === "track" ? (
              <TrackMsg key={t.id} t={t} now={now} extra={view === "full" && t === trackTurn ? miniMap : null} />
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
                  if (h) startTracking(h, it.convId);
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
                    <Meta items={[`${t.hits.length} hasil di sekitar ${t.place}`, t.filters?.category ? catLabel(t.filters.category) : null, t.filters?.maxPrice ? `≤ ${rupiah(t.filters.maxPrice)}` : null, t.filters?.pickup ? "antar-jemput" : null]} />
                  </p>
                )}
                {t.text && (
                  <div className="ai-a">
                    <Answer text={t.text} cites={t.hits.map((h) => h.service)} onCite={pickPin} active={active} />
                  </div>
                )}
                {t.flagged && <span className="pill pill-warning w-fit">Sebagian angka disaring karena tidak ada di data</span>}
                {view === "full" && t === latest && !trackTurn && miniMap}
                {t === latest && t.step >= 2 && list}

                {t.done && (
                  <div className="flex flex-wrap gap-2">
                    {t.hits.length >= 2 && (
                      <Link href={`/compare?ids=${t.hits.slice(0, 3).map((h) => h.service.id).join(",")}`} className="btn btn-sm">
                        <Scale size={14} /> Bandingkan [1][2]{t.hits.length > 2 ? "[3]" : ""}
                      </Link>
                    )}
                    {t.hits.length === 0 && (
                      <Link href={`/need/new?text=${encodeURIComponent(needOf(turns, ti))}`} className="btn btn-sm btn-soft">
                        <Megaphone size={14} /> Posting kebutuhan
                      </Link>
                    )}
                  </div>
                )}

                {t.done && t.hits.length > 0 && !turns.some((x) => x.role === "ask" && x.from === t.id) && (
                  <AskProposal
                    key={`ask-${t.id}`}
                    hits={t.hits}
                    initial={suggestQuestion(needOf(turns, ti), t.place, t.filters?.pickup ?? null)}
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

/** Kabar perjalanan dari agen: berangkat → setengah jalan → hampir sampai → sampai. */
function TrackMsg({ t, now, extra }: { t: TrackTurn; now: number; extra?: React.ReactNode }) {
  const p = progressOf(t, now);
  const left = Math.max(0, Math.ceil(t.eta * (1 - p)));
  const at = (k: number) => new Date(t.start + t.dur * k).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  const log: [number, string][] = [
    [0, `**${t.name}** [${t.n}] berangkat ${t.verb}. Perkiraan tiba ±${t.eta} menit (${kmText(t.km)} lewat jalan).`],
    [0.5, `Sudah setengah jalan, sekitar ${Math.max(1, Math.ceil(t.eta / 2))} menit lagi.`],
    [0.85, "Hampir sampai. Siap-siap di depan ya."],
    [1, `**${t.name}** sudah sampai di lokasimu.`],
  ];
  return (
    <AgentMsg meta={<span className={`pill ${p >= 1 ? "pill-success" : "pill-info"}`}>{p >= 1 ? "Sudah sampai" : `±${left} mnt lagi`}</span>}>
      {extra}
      <div className="track-bar" role="progressbar" aria-valuenow={Math.round(p * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${p * 100}%` }} />
      </div>
      <ol className="track-log">
        {log
          .filter(([k]) => p >= k)
          .map(([k, text]) => (
            <li key={k} className="fade-in">
              <time>{at(k)}</time>
              <div className="ai-a">
                <Answer text={text} cites={[]} onCite={() => {}} active={null} />
              </div>
            </li>
          ))}
      </ol>
      {p >= 1 && (
        <Link href={`/chat/${t.convId}`} className="btn btn-sm w-fit">
          <MessageCircle size={14} /> Lanjutkan di chat
        </Link>
      )}
      <p className="text-xs muted">Simulasi: perjalanan dipercepat untuk demo. Lokasi penyedia masih titik perkiraan.</p>
    </AgentMsg>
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
  const s = h.service;
  const p = provider(s.providerId);
  const price = priceFrom(s);
  const open = isOpenAt(s.schedule);
  return (
    <li data-hit={h.n}>
      <Link href={`/s/${s.id}`} className="hit" data-on={on} onMouseEnter={() => onHover(h.n)} onFocus={() => onHover(h.n)}>
        <span className="hit-n">{h.n}</span>
        <span className="min-w-0">
          <span className="hit-title">{cleanTitle(s.title)}</span>
          <span className="hit-sub">
            <Meta items={[p.name, kmText(h.km), open === true ? "buka" : open === false ? "tutup" : null]} />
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
    </li>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <AgentView />
    </Suspense>
  );
}
