"use client";

import Link from "next/link";
import { useState } from "react";
import { HelpCircle, Send } from "lucide-react";
import { rupiah } from "@oper/be/domain";
import { provider, type Service } from "@oper/be/seed";
import { useStore, type Conversation, type Quote } from "@/lib/store";

export type CompareRow = { n: number; name: string; svc?: Service; conv?: Conversation; quote?: Quote; km?: number };
type Preset = "cheap" | "fast" | "trusted";
const PRESETS: [Preset, string][] = [
  ["cheap", "Termurah"],
  ["fast", "Tercepat"],
  ["trusted", "Paling direkomendasikan"],
];

/** "Hari ini 14.00" → 14, "Besok 09.00" → 33. Makin kecil makin cepat; tak terbaca = null. */
function whenScore(when: string | null | undefined) {
  if (!when) return null;
  const day = /^hari ini/i.test(when) ? 0 : /^besok/i.test(when) ? 24 : /^lusa/i.test(when) ? 48 : null;
  if (day == null) return null;
  const h = when.match(/(\d{1,2})[.:](\d{2})/);
  return day + (h ? Number(h[1]) + Number(h[2]) / 60 : 12);
}

/** Jemput dibaca dari balasan penyedia itu sendiri; kalau tidak disebut, tidak ditebak. */
function pickupOf(r: CompareRow, since: number) {
  const said = r.conv?.messages.filter((m) => m.from === "them" && m.kind === "text" && m.at >= since && /jemput/i.test(m.text ?? "")) ?? [];
  const t = said.at(-1)?.text ?? "";
  if (!t) return { text: "Belum disebut", known: false, extra: 0 };
  if (/belum bisa|tidak bisa|nggak bisa/i.test(t)) return { text: "Tidak bisa, antar sendiri", known: true, extra: 0 };
  const fee = t.match(/tambah\s*Rp\s?([\d.]+)/i);
  if (fee) {
    const inTotal = /termasuk jemput/i.test(r.quote?.note ?? "");
    return { text: `+Rp${fee[1]}${inTotal ? ", sudah di total" : ", ditambahkan ke total"}`, known: true, extra: inTotal ? 0 : Number(fee[1].replace(/\./g, "")) };
  }
  return { text: "Termasuk", known: true, extra: 0 };
}

export function CompareTable({ rows, question, since, chosen, onPick }: { rows: CompareRow[]; question: string; since: number; chosen: number | null; onPick?: (n: number) => void }) {
  const { askFollowup } = useStore();
  const [preset, setPreset] = useState<Preset>("cheap");
  const [asked, setAsked] = useState<string[]>([]);
  const wantsPickup = /jemput|antar|ambil ke|datang/i.test(question);

  const data = rows.map((r) => {
    const p = r.svc ? provider(r.svc.providerId) : null;
    const pick = pickupOf(r, since);
    const total = r.quote?.price != null ? r.quote.price + pick.extra : null;
    const rec = p && p.recommendTotal ? Math.round((p.recommendYes / p.recommendTotal) * 100) : null;
    const missing = [total == null && "total", !r.quote?.when && "waktu", wantsPickup && !pick.known && "biaya jemput"].filter(Boolean) as string[];
    return { ...r, p, pick, total, rec, speed: whenScore(r.quote?.when), missing };
  });

  // Peringkat hanya untuk penawaran yang lengkap dan setara (jumlah/satuan sama).
  const unitOf = (d: (typeof data)[number]) => d.quote?.unit ?? "";
  const units = data.map(unitOf);
  const mainUnit = units.sort((a, b) => units.filter((u) => u === b).length - units.filter((u) => u === a).length)[0];
  const ranked = data.filter((d) => !d.missing.length && unitOf(d) === mainUnit);
  const best = (() => {
    if (!ranked.length) return null;
    const key = (d: (typeof data)[number]) => (preset === "cheap" ? d.total ?? Infinity : preset === "fast" ? d.speed ?? Infinity : -((d.rec ?? 0) * 10 + (d.p?.completed ?? 0) / 100));
    return [...ranked].sort((a, b) => key(a) - key(b))[0].n;
  })();
  const unranked = data.filter((d) => !ranked.includes(d));

  const cell = (d: (typeof data)[number], node: React.ReactNode, missing = false) =>
    d.conv ? (
      <Link href={`/chat/${d.conv.id}`} className={missing ? "cmp-cell cmp-missing" : "cmp-cell"} title="Buka pesan aslinya di chat">
        {node}
      </Link>
    ) : (
      <span className="cmp-cell">{node}</span>
    );

  const followup = (d: (typeof data)[number]) => {
    if (!d.conv) return;
    const parts = d.missing.map((m) => (m === "biaya jemput" ? "kalau dijemput ada biaya tambahan?" : m === "total" ? "totalnya berapa?" : "bisa kapan paling cepat?"));
    const reply = d.missing.includes("biaya jemput")
      ? d.svc?.pickup === false
        ? "Untuk jemput belum bisa kak, barangnya diantar ke tempat saya ya."
        : "Jemput bisa kak, tambah Rp5.000 ya."
      : "Siap kak, saya cek dulu dan kabari secepatnya.";
    askFollowup(d.conv.id, `Kak, satu lagi: ${parts.join(" Lalu ")}`, reply);
    setAsked((x) => [...x, d.conv!.id]);
  };

  return (
    <div className="cmp">
      <div className="cmp-head">
        <b className="text-sm">Laporan Perbandingan</b>
        <div className="cmp-presets" role="group" aria-label="Urutkan perbandingan">
          {PRESETS.map(([k, label]) => (
            <button key={k} className="chip chip-sm" aria-pressed={preset === k} onClick={() => setPreset(k)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="cmp-scroll">
        <table className="cmp-table" style={{ ["--cols" as string]: data.length }}>
          <thead>
            <tr>
              <th scope="col" />
              {data.map((d) => (
                <th key={d.n} scope="col" data-best={best === d.n || undefined} data-chosen={chosen === d.n || undefined}>
                  <span className="cite !m-0">{d.n}</span> {d.name}
                  {best === d.n && <span className="cmp-best">{PRESETS.find(([k]) => k === preset)![1]}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Total</th>
              {data.map((d) => (
                <td key={d.n} data-best={best === d.n || undefined}>{cell(d, d.total != null ? <b>{rupiah(d.total)}</b> : "Belum disebut", d.total == null)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Jumlah</th>
              {data.map((d) => (
                <td key={d.n} data-best={best === d.n || undefined}>{cell(d, d.quote?.unit ?? "Belum disebut", !d.quote?.unit)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Paling cepat</th>
              {data.map((d) => (
                <td key={d.n} data-best={best === d.n || undefined}>{cell(d, d.quote?.when ?? "Belum disebut", !d.quote?.when)}</td>
              ))}
            </tr>
            {wantsPickup && (
              <tr>
                <th scope="row">Jemput</th>
                {data.map((d) => (
                  <td key={d.n} data-best={best === d.n || undefined}>{cell(d, d.pick.text, !d.pick.known)}</td>
                ))}
              </tr>
            )}
            <tr>
              <th scope="row">Jarak</th>
              {data.map((d) => (
                <td key={d.n} data-best={best === d.n || undefined}>
                  <span className="cmp-cell">{d.km != null ? `±${d.km.toLocaleString("id-ID", { maximumFractionDigits: 1 })} km` : "–"}</span>
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Rekam jejak</th>
              {data.map((d) => (
                <td key={d.n} data-best={best === d.n || undefined}>
                  <span className="cmp-cell">{d.p ? (d.p.completed ? `${d.p.completed} selesai${d.rec != null ? `, ${d.rec}% rekomendasi` : ""}` : "Penyedia baru") : "–"}</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {unranked.length > 0 && (
        <div className="cmp-note">
          <HelpCircle size={15} className="flex-none mt-0.5" />
          <div className="grid gap-2">
            {unranked.map((d) => (
              <div key={d.n}>
                <span>
                  <b>{d.name}</b> tidak ikut diperingkat: {d.missing.length ? `belum menyebut ${d.missing.join(" dan ")}` : `jumlahnya beda (${d.quote?.unit ?? "?"})`}.
                </span>
                {d.missing.length > 0 && d.conv && !chosen && (
                  <button className="link !text-sm ml-1" onClick={() => followup(d)} disabled={asked.includes(d.conv.id)}>
                    <Send size={13} /> {asked.includes(d.conv.id) ? "Sudah ditanyakan" : "Tanyakan yang belum disebut"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {best != null && onPick && !chosen && (
        <p className="text-xs muted">Angka di tabel diambil dari pesan penyedia; ketuk untuk membuka pesan aslinya.</p>
      )}
    </div>
  );
}
