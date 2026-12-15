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
        className="ink-sticker flex items-center gap-2 rounded-full bg-white p-1 pl-4 sm:p-1.5 sm:pl-5 focus-within:shadow-[3px_3px_0_#1f6e4a]"
      >
        <Search size={17} className="shrink-0 text-muted" aria-hidden />
        <label htmlFor="hero-q" className="sr-only">
          Cari jasa
        </label>
        <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Laundry dekat Sekeloa di bawah 8rb/kg" className="min-w-0 flex-1 bg-transparent py-2 text-[14px] outline-none placeholder:text-muted-2 sm:text-[16px]" />
        <button type="submit" className="inline-flex min-h-10 shrink-0 items-center rounded-full border-[1.5px] border-ink bg-lime px-4 text-[13.5px] sm:min-h-11 sm:px-5 sm:text-[14px] font-semibold text-ink transition-colors hover:bg-[#e0ea78] sm:px-6 sm:text-[15px]">
          Cari
        </button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px] sm:mt-4 sm:gap-2 sm:text-[13px]">
        <span className="font-hand text-[14px] text-moss sm:text-[16px]">sering dicari:</span>
        {POPULAR.map((p) => (
          <button key={p} type="button" onClick={() => go(p)} className="rounded-full border border-line bg-white px-2.5 py-1 font-medium sm:px-3 sm:py-1.5 text-ink-soft transition-colors hover:border-moss hover:text-moss">
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
