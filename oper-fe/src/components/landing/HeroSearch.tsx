"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

const POPULAR = ["Laundry antar-jemput", "Angkut pindahan kos", "Servis laptop", "Les kalkulus"];

/** Pencarian di hero: masuk demo lalu langsung ke hasil pencarian. */
export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (text: string) => {
    const t = text.trim();
    const next = t ? `/search?q=${encodeURIComponent(t)}` : "/search";
    router.push(`/masuk?mode=demo&next=${encodeURIComponent(next)}`);
  };
  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(q);
        }}
        className="ink-sticker flex items-center gap-2 rounded-full bg-white p-1.5 pl-5 focus-within:shadow-[3px_3px_0_#1f6e4a]"
      >
        <Search size={19} className="shrink-0 text-muted" aria-hidden />
        <label htmlFor="hero-q" className="sr-only">
          Cari jasa
        </label>
        <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Laundry dekat Sekeloa di bawah 8rb/kg" className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] outline-none placeholder:text-muted-2 sm:text-[16px]" />
        <button type="submit" className="inline-flex min-h-11 shrink-0 items-center rounded-full border-[1.5px] border-ink bg-lime px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-[#e0ea78] sm:px-6 sm:text-[15px]">
          Cari
        </button>
      </form>
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
        <span className="font-hand text-[16px] text-moss">sering dicari:</span>
        {POPULAR.map((p) => (
          <button key={p} type="button" onClick={() => go(p)} className="rounded-full border border-line bg-white px-3 py-1.5 font-medium text-ink-soft transition-colors hover:border-moss hover:text-moss">
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
