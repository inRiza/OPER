"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Footprints, Shuffle, Truck } from "lucide-react";
import { AREAS, type AreaCode } from "@oper/be/domain";

export type SelectOption<T> = { value: T; label: string; hint?: string; icon?: ReactNode };

/**
 * Dropdown pilihan tunggal (bukan <select> bawaan): tombol + daftar beranimasi.
 * Keyboard: ↑/↓ pindah, Enter/Spasi pilih, Esc tutup. Klik di luar menutup.
 */
export function Select<T>({ value, options, onChange, placeholder = "Pilih…", label }: { value: T | undefined; options: SelectOption<T>[]; onChange: (v: T) => void; placeholder?: string; label: string }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const selected = options.findIndex((o) => Object.is(o.value, value));
  const cur = selected >= 0 ? options[selected] : null;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelectorAll<HTMLElement>("[role=option]")[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    setActive(Math.max(0, selected));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return show();
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      pick(active);
    }
  };

  return (
    <div className="sel" ref={box} onKeyDown={onKey}>
      <button type="button" className={`sel-btn ${open ? "is-open" : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => (open ? setOpen(false) : show())}>
        {cur?.icon && <span className="sel-ico">{cur.icon}</span>}
        <span className="min-w-0 flex-1 text-left">
          <span className={`block truncate ${cur ? "" : "text-muted-2"}`}>{cur?.label ?? placeholder}</span>
        </span>
        <ChevronDown size={16} className="sel-chev" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={list}
            id={id}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="sel-list"
          >
            {options.map((o, i) => (
              <button
                type="button"
                key={o.label}
                role="option"
                aria-selected={i === selected}
                data-active={i === active || undefined}
                className="sel-opt"
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(i)}
              >
                {o.icon && <span className="sel-ico">{o.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{o.label}</span>
                  {o.hint && <span className="block text-[12.5px] leading-snug text-muted">{o.hint}</span>}
                </span>
                {i === selected && <Check size={16} className="shrink-0 text-brand" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Dropdown pilihan ganda: daftar tetap terbuka saat memilih, tombol merangkum pilihan.
 * `locked` = nilai yang selalu terpilih dan tidak bisa dilepas (mis. area dasar dari titik peta).
 */
export function MultiSelect<T>({ value, options, onChange, placeholder = "Pilih…", label, locked = [] }: { value: T[]; options: SelectOption<T>[]; onChange: (v: T[]) => void; placeholder?: string; label: string; locked?: T[] }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  const isOn = (v: T) => value.some((x) => Object.is(x, v)) || locked.some((x) => Object.is(x, v));
  const chosen = options.filter((o) => isOn(o.value));
  const summary = chosen.length === 0 ? null : chosen.length <= 2 ? chosen.map((o) => o.label).join(", ") : `${chosen.slice(0, 2).map((o) => o.label).join(", ")} +${chosen.length - 2}`;

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.querySelectorAll<HTMLElement>("[role=option]")[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const toggle = (i: number) => {
    const v = options[i].value;
    if (locked.some((x) => Object.is(x, v))) return;
    onChange(value.some((x) => Object.is(x, v)) ? value.filter((x) => !Object.is(x, v)) : [...value, v]);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
    }
    if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      toggle(active);
    }
  };

  return (
    <div className="sel" ref={box} onKeyDown={onKey}>
      <button type="button" className={`sel-btn ${open ? "is-open" : ""}`} aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label} onClick={() => setOpen((o) => !o)}>
        <span className="min-w-0 flex-1 text-left">
          <span className={`block truncate ${summary ? "" : "text-muted-2"}`}>{summary ?? placeholder}</span>
        </span>
        {chosen.length > 0 && <span className="sel-count">{chosen.length}</span>}
        <ChevronDown size={16} className="sel-chev" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={list}
            id={id}
            role="listbox"
            aria-label={label}
            aria-multiselectable
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="sel-list"
          >
            {options.map((o, i) => {
              const on = isOn(o.value);
              const lock = locked.some((x) => Object.is(x, o.value));
              return (
                <button
                  type="button"
                  key={o.label}
                  role="option"
                  aria-selected={on}
                  aria-disabled={lock || undefined}
                  data-active={i === active || undefined}
                  className="sel-opt"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => toggle(i)}
                >
                  <span className={`sel-box ${on ? "on" : ""}`}>{on && <Check size={12} strokeWidth={3} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{o.label}</span>
                    {(lock || o.hint) && <span className="block text-[12.5px] leading-snug text-muted">{lock ? "Area lokasi usahamu" : o.hint}</span>}
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Area Oper untuk dropdown (area yang dilayani penyedia). */
export const AREA_OPTIONS: SelectOption<AreaCode>[] = AREAS.map((a) => ({ value: a.code, label: a.label }));

/** Preferensi antar-jemput peminta (daftar + halaman Saya). Dipakai Agen Cari untuk mengurutkan. */
export const PICKUP_OPTIONS: SelectOption<boolean | null>[] = [
  { value: true, label: "Dijemput atau didatangi", hint: "Penyedia yang bisa menjemput/datang diurutkan lebih atas", icon: <Truck size={15} /> },
  { value: false, label: "Aku bisa datang sendiri", hint: "Antar-jemput tidak jadi pertimbangan", icon: <Footprints size={15} /> },
  { value: null, label: "Tidak masalah", hint: "Agen tidak memakai ini untuk mengurutkan", icon: <Shuffle size={15} /> },
];
