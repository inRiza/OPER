"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Home, MessageCircle, Moon, Newspaper, PanelLeftClose, PanelLeftOpen, Plus, Search, Store, Sun, User } from "lucide-react";
import { useStore } from "@/lib/store";
import { Logo } from "./Logo";
import { ModelPicker } from "./ModelPicker";
import { Toast } from "./ui";

const LINKS = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/search", label: "Cari", icon: Search },
  { href: "/feed", label: "Sekitar", icon: Newspaper },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/me", label: "Saya", icon: User },
];

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/search" && path.startsWith("/s/")) || (href === "/me" && path.startsWith("/order")));

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { unread, toastMsg, theme, set, role, persona, navCollapsed } = useStore();
  const [fab, setFab] = useState(false);
  const hideFab = /^\/(chat\/.+|s\/|search|need\/new|me\/services\/new|order)/.test(path);

  return (
    <div className="app-frame" data-nav={navCollapsed ? "collapsed" : undefined}>
      <aside className="sidebar" aria-label="Navigasi">
        <div className="side-block side-top">
          <Link href="/" className="side-logo" aria-label="Oper, ke Beranda">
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
        <div className="side-block side-me mt-auto panel p-3 text-sm">
          <div className="label mb-1">Masuk sebagai</div>
          <b className="text-base block">{persona.name}</b>
          <div className="muted">{role === "requester" ? "Peminta jasa" : "Penyedia jasa"} (demo)</div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand-mobile shrink-0">
              <Logo size={28} />
            </Link>
            <div className="top-actions">
              <ModelPicker />
              <button className="icon-btn top-ctl" aria-label={theme === "dark" ? "Mode terang" : "Mode gelap"} onClick={() => set("theme", theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
              </button>
            </div>
          </div>
        </header>
        <main className="shell">{children}</main>
      </div>

      <nav className="tabbar" aria-label="Navigasi utama">
        {LINKS.map((l) => {
          const I = l.icon;
          const on = active(path, l.href);
          return (
            <Link key={l.href} href={l.href} aria-current={on ? "page" : undefined}>
              <I size={20} strokeWidth={on ? 2 : 1.75} />
              {l.label}
              {l.href === "/chat" && unread > 0 && <span className="tab-badge">{unread}</span>}
            </Link>
          );
        })}
      </nav>

      {!hideFab && (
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
