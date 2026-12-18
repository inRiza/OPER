"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { HandHelping, Megaphone, Search, X } from "lucide-react";
import { CATEGORIES, areaShort, catLabel, withNeighbors, type CategoryCode } from "@oper/be/domain";
import { CatIcon } from "@/components/icons";
import { NeedPosts } from "@/components/NeedPosts";
import { Select } from "@/components/Select";
import { Empty } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Cari untuk penyedia: kebutuhan peminta, dibagi "Sekitar kamu" dan "Area lain". */
export function NeedSearch() {
  const params = useSearchParams();
  const { needs, area, myProviderServices } = useStore();
  const catParam = params.get("cat");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState<CategoryCode | null>(CATEGORIES.some((c) => c.code === catParam) ? (catParam as CategoryCode) : null);
  const [mineOnly, setMineOnly] = useState(false);
  const myCats = useMemo(() => new Set<string>(myProviderServices.map((s) => s.category)), [myProviderServices]);
  const reach = withNeighbors([area]);
  const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);

  const list = needs
    .filter((n) => !n.mine && n.status === "open")
    .filter((n) => !cat || n.category === cat)
    .filter((n) => !mineOnly || (n.category && myCats.has(n.category)))
    .filter((n) => !words.length || words.every((w) => `${n.text} ${n.category ? catLabel(n.category) : ""} ${n.areas.map(areaShort).join(" ")}`.toLowerCase().includes(w)))
    .sort((a, b) => b.createdAt - a.createdAt);
  const nearby = list.filter((n) => n.areas.some((a) => reach.includes(a)));
  const others = list.filter((n) => !nearby.includes(n));

  return (
    <div className="page page-narrow page-head">
      <h1 className="h1">Cari kebutuhan</h1>
      <p>Kebutuhan peminta yang masih terbuka. Tawarkan bantuan langsung dari sini.</p>
      <label className="browse-search mt-4">
        <Search size={18} className="muted flex-none" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari kebutuhan, mis. angkut lemari" aria-label="Cari kebutuhan" enterKeyHint="search" />
        {q && (
          <button type="button" className="icon-btn" onClick={() => setQ("")} aria-label="Hapus kata kunci">
            <X size={15} />
          </button>
        )}
      </label>
      <div className="browse-dd mt-3" role="group" aria-label="Filter">
        <Select<CategoryCode | null> label="Kategori" value={cat} onChange={setCat} options={[{ value: null, label: "Semua kategori" }, ...CATEGORIES.map((c) => ({ value: c.code as CategoryCode | null, label: c.label, icon: <CatIcon code={c.code} size={15} /> }))]} />
        {myCats.size > 0 && (
          <Select<boolean>
            label="Tampilkan"
            value={mineOnly}
            onChange={setMineOnly}
            options={[
              { value: false, label: "Semua kebutuhan" },
              { value: true, label: "Sesuai layanan saya", icon: <HandHelping size={15} /> },
            ]}
          />
        )}
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <Empty icon={<Megaphone size={26} />} title="Belum ada kebutuhan yang cocok">
            Coba kata kunci atau filter lain, atau jadwalkan agen pencari kerja supaya dikabari saat ada yang baru.
          </Empty>
        </div>
      ) : (
        <>
          <section className="section !mt-5">
            <h2 className="section-title">Sekitar kamu · {areaShort(area)} dan area sebelah</h2>
            {nearby.length ? <NeedPosts list={nearby} /> : <p className="text-sm muted mt-2">Belum ada di sekitarmu.</p>}
          </section>
          {others.length > 0 && (
            <section className="section">
              <h2 className="section-title">Area lain</h2>
              <NeedPosts list={others} />
            </section>
          )}
        </>
      )}
    </div>
  );
}
