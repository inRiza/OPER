"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Check, Cpu } from "lucide-react";
import { DEFAULT_MODEL, MODELS } from "@oper/be/agent/models";
import { SectionHead } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Pengaturan model untuk semua fitur AI (Agen Cari, Bantuan agen, ekstraksi penawaran, draf layanan). Ada di Saya. */
export function ModelSetting() {
  const { model: picked, set, toast } = useStore();
  // "Mesin aturan" hanya ditawarkan bila server mengaktifkan AGENT_FALLBACK=true.
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { fallback?: boolean }) => setFallback(d.fallback === true))
      .catch(() => {});
  }, []);
  const model = !fallback && picked === "rules" ? DEFAULT_MODEL : picked;
  return (
    <section className="section" id="model-ai">
      <SectionHead title="Model AI" sub="Dipakai Agen Cari, Bantuan agen, pembacaan penawaran, dan draf layanan. Pilihan tersimpan di perangkat ini." />
      <div className="model-list" role="radiogroup" aria-label="Model untuk fitur AI">
        {MODELS.filter((m) => fallback || m.id !== "rules").map((m) => {
          const on = m.id === model;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              className="model-opt"
              onClick={() => {
                if (on) return;
                set("model", m.id);
                toast(`Model: ${m.label}`);
              }}
            >
              {on && <motion.span layoutId="model-on" className="model-opt-bg" transition={{ type: "spring", stiffness: 520, damping: 40 }} />}
              <span className={`live-dot ${m.id === "rules" ? "off" : ""}`} />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold">{m.label}</span>
                <span className="block text-sm muted">{m.note}</span>
              </span>
              {on ? <Check size={16} className="text-[var(--brand)]" /> : m.id === "rules" ? <Cpu size={15} className="muted" /> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
