"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Check, CircleCheck, MessageCircle, MessageSquareText } from "lucide-react";
import { AREA_CENTER, areaShort, distanceKm, kmText, rupiah, serviceLocation } from "@oper/be/domain";
import { provider } from "@oper/be/seed";
import { AssistantPanel } from "@/components/AssistantPanel";
import { ResultsMap, roadPath, type Pin, type Track } from "@/components/ResultsMap";
import { Avatar, BackLink, Meta, Sheet, cleanTitle } from "@/components/ui";
import { etaMinutes, orderPhase, pathKm, pointAt, tripProgress, verbFor } from "@/lib/orders";
import { isLiveProvider } from "@oper/be/live";
import { useStore } from "@/lib/store";

const hm = (t: number | null) => (t ? new Date(t).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "");

/**
 * Halaman pesanan: status & peta dijalankan oleh SISTEM (bukan agen).
 * Agen hanya tersedia sebagai "Bantuan agen" untuk tanya-jawab seputar pesanan ini.
 */
export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { orders, allServices, area, theme, finishOrder, ready } = useStore();
  const o = orders.find((x) => x.id === id);
  const svc = o ? allServices.find((x) => x.id === o.serviceId) : undefined;
  const [now, setNow] = useState(() => Date.now());
  const [path, setPath] = useState<[number, number][] | null>(null);
  const [help, setHelp] = useState(false);

  const me = AREA_CENTER[area];
  const prov = useMemo(() => (svc ? serviceLocation(svc) : null), [svc]);
  const phase = o ? orderPhase(o, now) : "waiting";
  const live = phase === "waiting" || phase === "accepted" || phase === "otw";

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setNow(Date.now()), 300);
    return () => clearInterval(t);
  }, [live]);

  // Rute jalan: penjual → pengguna (dijemput/diantar) atau pengguna → penjual (datang sendiri)
  useEffect(() => {
    if (!o || !prov) return;
    let dead = false;
    const [a, b] = o.comes ? [prov, me] : [me, prov];
    roadPath(a, b).then((road) => {
      if (!dead)
        setPath(
          road ?? [
            [a.lat, a.lng],
            [b.lat, b.lng],
          ],
        );
    });
    return () => {
      dead = true;
    };
  }, [o, prov, me]);

  if (!ready) return <div className="skeleton h-40 mt-6" />;
  if (!o || !svc || !prov)
    return (
      <div className="page page-narrow">
        <BackLink />
        <p className="muted text-base">Pesanan tidak ditemukan.</p>
      </div>
    );

  const p = provider(svc.providerId);
  const km = path ? pathKm(path) : distanceKm(me, prov);
  const eta = etaMinutes(km);
  const prog = tripProgress(o, now);
  const left = Math.max(0, Math.ceil(eta * (1 - prog)));
  const moving = o.comes && (phase === "otw" || phase === "arrived" || (phase === "done" && o.startAt != null));

  const track: Track | null = moving && path ? { path, pos: pointAt(path, phase === "otw" ? prog : 1), arrived: phase !== "otw", label: phase === "otw" ? `${p.name}, ±${left} mnt` : `${p.name} sudah sampai` } : null;
  const pins: Pin[] = track ? [] : [{ n: 1, id: svc.id, lat: prov.lat, lng: prov.lng, title: p.name }];

  const head = {
    waiting: o.declined
      ? [`${p.name} menolak pesanan ini`, "Coba cari jadwal lain lewat chat, atau pesan jasa lain."]
      : isLiveProvider(svc.providerId)
        ? [`Menunggu konfirmasi ${p.name}…`, `Pesananmu sudah masuk ke akun ${p.name}. Halaman ini berubah begitu dia menerima.`]
        : [`Menunggu konfirmasi ${p.name}…`, "Pesananmu sudah terkirim. Penjual biasanya membalas dalam beberapa detik."],
    accepted: [`${p.name} menerima pesananmu`, `Bersiap berangkat untuk ${verbFor(svc)}.`],
    otw: [`${p.name} dalam perjalanan`, null],
    arrived: [`${p.name} sudah sampai`, "Temui penjual di lokasimu."],
    visit: ["Pesanan diterima", `Datang ke lokasi ${p.name}, sekitar ${kmText(km)} dari ${areaShort(area)}. Alamat lengkap dikirim lewat chat.`],
    done: ["Pesanan selesai", "Terima kasih. Beri konfirmasi dan rekomendasi lewat chat."],
  }[phase];

  const steps: { label: string; at: number | null; state: "done" | "current" | "next" }[] = [];
  const st = (doneIf: boolean, currentIf: boolean) => (doneIf ? "done" : currentIf ? "current" : "next") as "done" | "current" | "next";
  steps.push({ label: "Dipesan", at: o.createdAt, state: "done" });
  steps.push({ label: "Diterima penjual", at: phase === "waiting" ? null : o.acceptAt, state: st(phase !== "waiting", phase === "waiting") });
  if (o.comes) {
    steps.push({ label: "Dalam perjalanan", at: phase === "otw" || phase === "arrived" || phase === "done" ? o.startAt : null, state: st(phase === "arrived" || phase === "done", phase === "accepted" || phase === "otw") });
    steps.push({ label: "Sampai di lokasimu", at: phase === "arrived" || phase === "done" ? (o.startAt ?? 0) + o.dur : null, state: st(phase === "arrived" || phase === "done", false) });
  } else {
    steps.push({ label: "Datang ke lokasi penjual", at: null, state: st(phase === "done", phase === "visit") });
  }
  steps.push({ label: "Selesai", at: o.doneAt, state: st(phase === "done", phase === "arrived") });

  if (phase === "waiting")
    return (
      <div className="page order-wait">
        <BackLink />
        <div className="order-wait-main" role="status" aria-live="polite">
          <div className="order-wait-ring">
            <i />
            <i />
            <i />
            <Avatar name={p.name} size={72} />
          </div>
          <h1 className="h1 mt-6">{head[0]}</h1>
          <p className="muted text-base mt-2">{head[1]}</p>
          {o.declined ? (
            <Link href={`/chat/${o.convId}`} className="btn mt-4">
              Buka chat
            </Link>
          ) : (
          <span className="dots mt-4 muted" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          )}
          <div className="order-card order-wait-card">
            <div className="flex items-center gap-3">
              <Avatar name={p.name} size={40} />
              <div className="min-w-0 flex-1 text-left">
                <b className="block truncate">{cleanTitle(svc.title)}</b>
                <span className="text-sm muted">{o.price != null ? `${rupiah(o.price)}${o.unit ? ` / ${o.unit}` : ""}` : "Tarif disepakati lewat chat"}</span>
              </div>
            </div>
            <Link href={`/chat/${o.convId}`} className="btn btn-sm">
              <MessageCircle size={15} /> Chat penjual
            </Link>
          </div>
        </div>
      </div>
    );

  return (
    <div className="page order-page">
      <div className="order-grid">
        <div className="order-map">
          <div className="order-map-back">
            <BackLink />
          </div>
          <ResultsMap user={me} pins={pins} phase="found" routes={!o.comes} active={null} onPick={() => {}} dark={theme === "dark"} track={track} />
          <span className="map-status">
            {live && <span className="live-dot" />}
            {head[0]}
          </span>
        </div>

        <div className="order-side">
          <section className="order-card">
            <div className="flex items-center gap-3">
              <Avatar name={p.name} size={44} />
              <div className="min-w-0 flex-1">
                <b className="block truncate">{cleanTitle(svc.title)}</b>
                <span className="text-sm muted">{p.name}</span>
              </div>
            </div>
            <div className="order-head">
              {phase === "done" || phase === "arrived" ? <CircleCheck size={20} className="text-[var(--success)]" /> : <span className="live-dot" />}
              <div className="min-w-0">
                <h1 className="h2">{head[0]}</h1>
                {phase === "otw" ? (
                  <p className="text-sm muted mt-1">
                    <Meta items={[`Tiba sekitar ${left} menit lagi`, `${kmText(km)} lewat jalan`]} />
                  </p>
                ) : (
                  head[1] && <p className="text-sm muted mt-1">{head[1]}</p>
                )}
              </div>
            </div>
            {o.comes && (
              <div className="track-bar" role="progressbar" aria-valuenow={Math.round(prog * 100)} aria-valuemin={0} aria-valuemax={100}>
                <span style={{ width: `${(phase === "accepted" ? 0 : prog) * 100}%` }} />
              </div>
            )}
          </section>

          <section className="order-card">
            <h2 className="label">Status</h2>
            <ol className="order-steps">
              {steps.map((s) => (
                <li key={s.label} data-state={s.state}>
                  <span className="dot">{s.state === "done" ? <Check size={12} strokeWidth={3} /> : s.state === "current" ? <span /> : null}</span>
                  <span className="flex-1">{s.label}</span>
                  <time>{hm(s.at)}</time>
                </li>
              ))}
            </ol>
          </section>

          <section className="order-card">
            <h2 className="label">Rincian</h2>
            <dl className="order-dl">
              <dt>Tarif</dt>
              <dd>{o.price != null ? `${rupiah(o.price)}${o.unit ? ` / ${o.unit}` : ""}` : "Disepakati lewat chat"}</dd>
              <dt>{o.comes ? "Lokasi jemput" : "Lokasi penjual"}</dt>
              <dd>{o.comes ? `${areaShort(area)} (titik tengah area)` : `Sekitar ${areaShort(svc.areas[0])}`}</dd>
              <dt>Jarak</dt>
              <dd>{kmText(km)} lewat jalan</dd>
              {svc.terms && (
                <>
                  <dt>Syarat</dt>
                  <dd>{svc.terms}</dd>
                </>
              )}
            </dl>
          </section>

          <div className="order-actions">
            <Link href={`/chat/${o.convId}`} className="btn">
              <MessageCircle size={17} /> Chat penjual
            </Link>
            <button type="button" className="btn" onClick={() => setHelp(true)}>
              <MessageSquareText size={17} /> Bantuan agen
            </button>
          </div>
          {(phase === "arrived" || phase === "visit") && (
            <button type="button" className="cta" onClick={() => finishOrder(o.id)}>
              <Check size={18} />
              <span>Tandai selesai</span>
            </button>
          )}
          <p className="footnote">Simulasi demo: penjual menerima otomatis dan perjalanan dipercepat. Lokasi penjual masih titik perkiraan.</p>
        </div>
      </div>

      <Sheet open={help} onClose={() => setHelp(false)} label="Bantuan agen">
        <div className="h-[78dvh] flex flex-col">
          <AssistantPanel
            sources={[svc]}
            context="pesanan ini"
            title="Bantuan agen"
            onCite={() => {}}
            onClose={() => setHelp(false)}
            ideas={["Apa saja yang termasuk di paket ini?", "Berapa totalnya kalau 5 kg?", "Bagaimana kalau aku tidak di tempat saat dijemput?"]}
          />
        </div>
      </Sheet>
    </div>
  );
}
