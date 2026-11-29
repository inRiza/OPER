"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { ArrowLeft, MessageCircle, Sparkles, X } from "lucide-react";
import { areaShort, rupiah, scheduleText } from "@oper/be/domain";
import { priceFrom, priceUnit, provider } from "@oper/be/seed";
import { publicSummary } from "@oper/be/search";
import { compareSummary } from "@oper/agent/rules";
import { Answer, AssistantPanel } from "@/components/AssistantPanel";
import { Avatar, Empty, Sheet, Unknown } from "@/components/ui";
import { useStore } from "@/lib/store";

function CompareView() {
  const params = useSearchParams();
  const { allServices, toggleCompare } = useStore();
  const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
  const list = ids.map((id) => allServices.find((s) => s.id === id)).filter((s): s is NonNullable<typeof s> => !!s);
  const [ai, setAi] = useState(false);
  const summary = useMemo(() => compareSummary(list.map((s, i) => ({ ...publicSummary(s), n: i + 1, id: s.id }))), [list]);

  if (list.length < 2)
    return (
      <div className="page pt-6">
        <Empty icon={<Sparkles size={26} />} title="Pilih minimal 2 jasa">
          <p className="muted text-[13.5px] mt-1 mb-4">Tekan &quot;Bandingkan&quot; di kartu jasa pada hasil pencarian.</p>
          <Link href="/search" className="btn">
            Ke pencarian
          </Link>
        </Empty>
      </div>
    );

  const prices = list.map(priceFrom);
  const minPrice = Math.min(...prices.filter((x): x is number => x != null));
  const replies = list.map((s) => provider(s.providerId).replyMin);
  const minReply = Math.min(...replies.filter((x): x is number => x != null));
  const done = list.map((s) => provider(s.providerId).completed);
  const maxDone = Math.max(...done);

  const rows: { label: string; cells: React.ReactNode[] }[] = [
    { label: "Tarif mulai", cells: list.map((s, i) => (prices[i] == null ? <Unknown key={i} /> : <span key={i} className={prices[i] === minPrice ? "best" : ""}>{rupiah(prices[i]!)}{priceUnit(s) ? `/${priceUnit(s)}` : ""}</span>)) },
    { label: "Paket", cells: list.map((s, i) => <ul key={i} className="grid gap-1">{s.packages.map((p) => <li key={p.name}>{p.name}: {p.priceMin != null ? `${rupiah(p.priceMin)}${p.unit ? "/" + p.unit : ""}` : <Unknown />}</li>)}</ul>) },
    { label: "Area", cells: list.map((s, i) => <span key={i}>{s.areas.map(areaShort).join(", ")}</span>) },
    { label: "Jadwal", cells: list.map((s, i) => (s.schedule ? <span key={i}>{scheduleText(s.schedule)}</span> : <Unknown key={i} />)) },
    { label: "Antar-jemput", cells: list.map((s, i) => (s.pickup == null ? <Unknown key={i} /> : <span key={i}>{s.pickup ? "Ya" : "Tidak"}</span>)) },
    { label: "Syarat", cells: list.map((s, i) => (s.terms ? <span key={i}>{s.terms}</span> : <Unknown key={i} />)) },
    { label: "Waktu balas", cells: list.map((s, i) => (replies[i] == null ? <Unknown key={i} /> : <span key={i} className={replies[i] === minReply ? "best" : ""}>±{replies[i]} mnt</span>)) },
    { label: "Selesai", cells: list.map((s, i) => <span key={i} className={done[i] === maxDone && maxDone > 0 ? "best" : ""}>{done[i]} pekerjaan</span>) },
    { label: "Rekomendasi", cells: list.map((s, i) => { const p = provider(s.providerId); return p.recommendTotal ? <span key={i}>{Math.round((p.recommendYes / p.recommendTotal) * 100)}%</span> : <Unknown key={i}>Belum ada</Unknown>; }) },
  ];

  return (
    <div className="page pt-4">
      <Link href="/search" className="link mb-3">
        <ArrowLeft size={15} /> Kembali
      </Link>
      <h1 className="h1">Bandingkan {list.length} jasa</h1>

      <div className="glass mt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="ai-orb !w-8 !h-8 !rounded-[10px]">
            <Sparkles size={15} />
          </span>
          <b className="text-[14px]">Ringkasan</b>
          <span className="engine engine-rules">Dari data tabel</span>
        </div>
        <div className="ai-a text-[14px]">
          <Answer text={summary} cites={list} onCite={() => {}} active={null} />
        </div>
        <button className="ai-btn mt-3" onClick={() => setAi(true)}>
          <Sparkles size={15} /> Tanya AI soal perbandingan ini
        </button>
      </div>

      <div className="cmp-wrap mt-5">
        <table className="cmp">
          <thead>
            <tr>
              <th />
              {list.map((s, i) => (
                <th key={s.id}>
                  <div className="flex items-start gap-2">
                    <span className="cite !static !min-w-[22px] !h-[22px]">{i + 1}</span>
                    <button className="ml-auto muted" aria-label="Keluarkan dari perbandingan" onClick={() => toggleCompare(s.id)}>
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Avatar name={provider(s.providerId).name} size={30} />
                    <div className="min-w-0">
                      <Link href={`/s/${s.id}`} className="block font-bold text-[13.5px] leading-tight hover:underline">
                        {s.title}
                      </Link>
                      <span className="text-[11.5px] muted">{provider(s.providerId).name}</span>
                    </div>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td>{r.label}</td>
                {r.cells.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
            <tr>
              <td />
              {list.map((s) => (
                <td key={s.id}>
                  <Link href={`/s/${s.id}`} className="btn btn-sm btn-soft">
                    <MessageCircle size={14} /> Lihat & chat
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <Sheet open={ai} onClose={() => setAi(false)} label="Tanya AI">
        <div className="h-[78dvh] flex flex-col">
          <AssistantPanel sources={list} context="perbandingan" onCite={() => {}} onClose={() => setAi(false)} />
        </div>
      </Sheet>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="skeleton h-40 mt-6" />}>
      <CompareView />
    </Suspense>
  );
}
