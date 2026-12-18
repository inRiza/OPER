"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChevronDown, Home, LogOut, MessageCircle, Moon, Newspaper, PanelLeftClose, PanelLeftOpen, Plus, RefreshCw, RotateCcw, Search, Store, Sun, User } from "lucide-react";
import { areaShort } from "@oper/be/domain";
import { useStore } from "@/lib/store";
import { Logo } from "./Logo";
import { Avatar, Toast } from "./ui";

const LINKS: { href: string; label: string; icon: typeof Home; sideOnly?: boolean }[] = [
  { href: "/beranda", label: "Beranda", icon: Home },
  { href: "/search", label: "Cari", icon: Search },
  { href: "/feed", label: "Sekitar", icon: Newspaper },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/agenda", label: "Agenda", icon: CalendarDays, sideOnly: true },
  { href: "/me", label: "Saya", icon: User },
];

const TITLES: [RegExp, string][] = [
  [/^\/beranda/, "Beranda"],
  [/^\/search/, "Cari jasa"],
  [/^\/s\//, "Profil jasa"],
  [/^\/order/, "Pesanan"],
  [/^\/feed/, "Sekitar"],
  [/^\/chat/, "Chat"],
  [/^\/agenda/, "Agenda"],
  [/^\/p\//, "Profil penyedia"],
  [/^\/need\/new/, "Posting kebutuhan"],
  [/^\/me\/services\/new/, "Tawarkan jasa"],
  [/^\/me\/kelola/, "Kelola halaman"],
  [/^\/me/, "Akun saya"],
];

const active = (path: string, href: string) => (href === "/beranda" ? path === "/beranda" : path.startsWith(href) || (href === "/search" && path.startsWith("/s/")) || (href === "/me" && path.startsWith("/order")));

/** Switch tema: kenop meluncur dengan pegas (motion), ikon matahari/bulan berganti di dalamnya. */
function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Mode gelap" className="theme-switch top-ctl" data-on={dark || undefined} onClick={onToggle}>
      <Sun size={14} className="theme-switch-ico" aria-hidden />
      <Moon size={14} className="theme-switch-ico" aria-hidden />
      <motion.span className="theme-switch-knob" layout transition={{ type: "spring", stiffness: 500, damping: 34, mass: 0.8 }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={dark ? "moon" : "sun"} className="grid place-items-center" initial={{ rotate: -90, scale: 0.4, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.4, opacity: 0 }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
            {dark ? <Moon size={14} /> : <Sun size={14} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

function UserMenu() {
  const { persona, role, area, signOut, set, toast, resetDemo, resetting } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div className="relative" ref={box}>
      <button className="user-btn" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open} aria-label="Menu akun">
        <Avatar name={persona.name} size={30} />
        <span className="user-btn-text">
          <b>{persona.name}</b>
          <span className="user-btn-sub">
            <span className="role-badge" data-role={role}>{role === "requester" ? "Peminta" : "Penyedia"}</span>
            <small>{areaShort(area)}</small>
          </span>
        </span>
        <ChevronDown size={14} className="muted" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" className="user-menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
            <div className="px-3 pb-2 pt-2.5">
              <b className="block text-base">{persona.name}</b>
              <span className="text-sm muted">{role === "requester" ? "Sedang sebagai peminta jasa" : "Sedang sebagai penyedia jasa"}</span>
            </div>
            <button
              role="menuitem"
              className="user-item"
              onClick={() => {
                const r = role === "requester" ? "provider" : "requester";
                set("role", r);
                setOpen(false);
                toast(r === "provider" ? "Sekarang sebagai penyedia" : "Sekarang sebagai peminta");
                router.push(r === "provider" ? "/feed" : "/beranda");
              }}
            >
              <RefreshCw size={15} /> Ganti ke {role === "requester" ? "penyedia" : "peminta"}
            </button>
            <Link role="menuitem" href="/me" className="user-item" onClick={() => setOpen(false)}>
              <User size={15} /> Akun saya
            </Link>
            <button
              role="menuitem"
              className="user-item"
              disabled={resetting}
              onClick={async () => {
                if (!confirmReset) return setConfirmReset(true);
                await resetDemo();
                setConfirmReset(false);
                setOpen(false);
              }}
            >
              {resetting ? <span className="spin" aria-hidden="true" /> : <RotateCcw size={15} />}
              {resetting ? "Mereset data demo…" : confirmReset ? "Yakin? Klik lagi untuk reset" : "Reset data demo"}
            </button>
            <button
              role="menuitem"
              className="user-item text-[var(--danger)]"
              onClick={() => {
                signOut();
                router.replace("/masuk");
              }}
            >
              <LogOut size={15} /> Keluar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { unread, toastMsg, theme, set, navCollapsed } = useStore();
  const [fab, setFab] = useState(false);
  const showFab = /^\/feed/.test(path);
  const title = TITLES.find(([r]) => r.test(path))?.[1] ?? "";

  return (
    <div className="app-frame" data-nav={navCollapsed ? "collapsed" : undefined}>
      <aside className="sidebar" aria-label="Navigasi">
        <div className="side-block side-top">
          <Link href="/beranda" className="side-logo" aria-label="Oper, ke Beranda">
            <Logo size={28} word={!navCollapsed} />
          </Link>
          <button className="side-toggle" onClick={() => set("navCollapsed", !navCollapsed)} aria-label={navCollapsed ? "Buka sidebar" : "Ciutkan sidebar"} aria-expanded={!navCollapsed} title={navCollapsed ? "Buka sidebar" : "Ciutkan sidebar"}>
            {navCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>
        {LINKS.map((l) => {
          const I = l.icon;
          return (
            <Link key={l.href} href={l.href} className="side-link" aria-current={active(path, l.href) ? "page" : undefined} title={navCollapsed ? l.label : undefined} aria-label={l.label}>
              <I size={18} strokeWidth={active(path, l.href) ? 2 : 1.75} />
              <span className="side-label">{l.label}</span>
              {l.href === "/chat" && unread > 0 && <span className="tab-badge">{unread}</span>}
            </Link>
          );
        })}
        <div className="side-block mt-6 grid gap-2">
          <Link href="/need/new" className="cta cta-sm !w-full" title="Posting kebutuhan" aria-label="Posting kebutuhan">
            <Plus size={16} />
            <span className="side-label">Posting kebutuhan</span>
          </Link>
          <Link href="/me/services/new" className="btn btn-block" title="Tawarkan jasa" aria-label="Tawarkan jasa">
            <Store size={16} /> <span className="side-label">Tawarkan jasa</span>
          </Link>
        </div>
        <p className="side-block side-me mt-auto text-xs muted">Prototipe STACK 2026 · data penyedia simulasi</p>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/beranda" className="brand-mobile shrink-0">
              <Logo size={28} />
            </Link>
            <h1 className="top-title">{title}</h1>
            <div className="top-actions">
              <ThemeToggle dark={theme === "dark"} onToggle={() => set("theme", theme === "dark" ? "light" : "dark")} />
              <UserMenu />
            </div>
          </div>
        </header>
        <main className="shell">{children}</main>
      </div>

      <nav className="tabbar" aria-label="Navigasi utama">
        {LINKS.filter((l) => !l.sideOnly).map((l) => {
          const I = l.icon;
          // Di HP, Agenda tinggal di halaman Saya.
          const on = active(path, l.href) || (l.href === "/me" && path.startsWith("/agenda"));
          return (
            <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined}>
              <I size={20} strokeWidth={on ? 2 : 1.75} />
              {l.label}
              {l.href === "/chat" && unread > 0 && <span className="tab-badge">{unread}</span>}
            </Link>
          );
        })}
      </nav>

      {showFab && (
        <>
          <AnimatePresence>
            {fab && (
              <motion.div className="fab-menu" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }}>
                <button className="fab-item" onClick={() => (setFab(false), router.push("/need/new"))}>
                  <span className="row-ico !w-8 !h-8">
                    <Plus size={16} />
                  </span>
                  Posting kebutuhan
                </button>
                <button className="fab-item" onClick={() => (setFab(false), router.push("/me/services/new"))}>
                  <span className="row-ico !w-8 !h-8">
                    <Store size={16} />
                  </span>
                  Tawarkan jasa
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <button className="fab" aria-label="Buat" aria-expanded={fab} onClick={() => setFab((v) => !v)}>
            <Plus size={24} strokeWidth={2} />
          </button>
        </>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
