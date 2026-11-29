"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BadgeCheck, CheckCircle2, Clock3, X } from "lucide-react";
import { initials, rupiah } from "@oper/be/domain";
import type { Provider } from "@oper/be/seed";

const GRADS = [
  ["#FF9A68", "#E2553A"],
  ["#7A6AF8", "#5B50E0"],
  ["#2BB3A3", "#1F7A6D"],
  ["#F2B84B", "#D98A0F"],
  ["#E66BA0", "#B83A72"],
  ["#5B9BF0", "#2F5BD3"],
];

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = GRADS[h % GRADS.length];
  return (
    <span className="avatar" aria-hidden="true" style={{ width: size, height: size, borderRadius: size * 0.34, fontSize: size * 0.36, background: `linear-gradient(155deg, ${a}, ${b})` }}>
      {initials(name)}
    </span>
  );
}

export function Ticker({ value, format = rupiah }: { value: number; format?: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (reduce) {
      prev.current = value;
      setShown(value);
      return;
    }
    const from = prev.current;
    const start = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 600);
      setShown(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
      else prev.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return <span className="tabular">{format(shown)}</span>;
}

export function Unknown({ children = "Tidak disebut" }: { children?: React.ReactNode }) {
  return <span className="unknown">{children}</span>;
}

export function Price({ value, unit, size = "md" }: { value: number | null; unit?: string | null; size?: "md" | "lg" }) {
  if (value == null) return <Unknown />;
  return (
    <span className={size === "lg" ? "big-price" : "tabular font-extrabold"}>
      {rupiah(value)}
      {unit && <small className="text-[0.5em] font-semibold text-[var(--muted)] tracking-normal">/{unit}</small>}
    </span>
  );
}

export function TrustBadges({ p, compact = false }: { p: Provider; compact?: boolean }) {
  const pct = p.recommendTotal ? Math.round((p.recommendYes / p.recommendTotal) * 100) : null;
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {p.verified && (
        <span className="pill pill-success" title="Nomor HP terverifikasi (simulasi dari data seed)">
          <BadgeCheck size={12} />
          {compact ? "Terverifikasi" : "Nomor terverifikasi"}
        </span>
      )}
      {p.completed > 0 ? (
        <span className="pill pill-brand">
          <CheckCircle2 size={12} />
          {p.completed} selesai{pct != null && !compact ? ` · ${pct}% rekomendasi` : ""}
        </span>
      ) : (
        <span className="pill">Baru bergabung</span>
      )}
      {p.replyMin != null && !compact && (
        <span className="pill">
          <Clock3 size={12} />
          balas ±{p.replyMin} mnt
        </span>
      )}
    </span>
  );
}

export function StatusTag({ s }: { s: "live" | "sim" | "plan" }) {
  const map = { live: ["status-live", "✅ Jalan"], sim: ["status-sim", "🧪 Simulasi"], plan: ["status-plan", "🗓 Rencana"] } as const;
  return <span className={`status-tag ${map[s][0]}`}>{map[s][1]}</span>;
}

export function EngineChip({ mode }: { mode: "ai" | "rules" | null }) {
  if (!mode) return null;
  return <span className={`engine ${mode === "ai" ? "engine-ai" : "engine-rules"}`}>{mode === "ai" ? "AI" : "Aturan"}</span>;
}

export function SectionHead({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="section-head">
      <div className="min-w-0">
        <h2 className="section-title">{title}</h2>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="empty fade-in">
      <div className="empty-ico">{icon}</div>
      <h2 className="h2">{title}</h2>
      {children}
    </div>
  );
}

export function Sheet({ open, onClose, title, children, label }: { open: boolean; onClose: () => void; title?: React.ReactNode; label: string; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", key);
    };
  }, [open, onClose]);
  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="sheet-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="sheet"
            initial={reduce ? false : { y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 60, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            drag={reduce ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={(_, i) => i.offset.y > 110 && onClose()}
          >
            <div className="sheet-grab" />
            {title !== undefined && (
              <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-2">
                <div className="min-w-0 flex-1">{title}</div>
                <button className="icon-btn" onClick={onClose} aria-label="Tutup">
                  <X size={18} />
                </button>
              </div>
            )}
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Toast({ msg }: { msg: { id: string; text: string } | null }) {
  return (
    <>
      <AnimatePresence>
        {msg && (
          <motion.div key={msg.id} className="toast" initial={{ opacity: 0, y: 14, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 8, x: "-50%" }} transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}>
            <CheckCircle2 size={16} />
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">
        {msg?.text}
      </p>
    </>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}
