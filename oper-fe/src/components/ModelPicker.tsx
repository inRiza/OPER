"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Cpu } from "lucide-react";
import { MODELS, modelLabel } from "@oper/agent/models";
import { useStore } from "@/lib/store";

export function ModelPicker() {
  const { model, set, toast } = useStore();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="relative" ref={box}>
      <button className="chip !min-h-[36px] !px-3 !text-[12.5px]" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}>
        <span className={`live-dot ${model === "rules" ? "" : "brand"}`} style={model === "rules" ? { background: "var(--muted-2)" } : undefined} />
        <span className="max-w-[110px] truncate">{modelLabel(model)}</span>
        <ChevronDown size={13} className="muted" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Model AI"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="absolute right-0 top-[calc(100%+8px)] z-50 w-[260px] card p-1.5"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="label px-3 pt-2 pb-1.5 flex items-center gap-1.5">
              <Cpu size={12} /> Model untuk fitur AI
            </div>
            {MODELS.map((m) => (
              <button
                key={m.id}
                role="option"
                aria-selected={m.id === model}
                className="w-full flex items-center gap-2 rounded-xl px-3 py-2.5 text-left hover:bg-[var(--subtle)]"
                onClick={() => {
                  set("model", m.id);
                  setOpen(false);
                  toast(`Model: ${m.label}`);
                }}
              >
                <span className="flex-1">
                  <span className="block text-[13.5px] font-bold">{m.label}</span>
                  <span className="block text-[12px] muted">{m.note}</span>
                </span>
                {m.id === model && <Check size={16} className="text-[var(--brand)]" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
