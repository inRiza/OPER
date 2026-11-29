"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Home, MessageCircle, Moon, Newspaper, Plus, Search, Store, Sun, User } from "lucide-react";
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

const active = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href) || (href === "/search" && (path.startsWith("/s/") || path.startsWith("/compare"))));

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { unread, toastMsg, theme, set, role, persona } = useStore();
  const [fab, setFab] = useState(false);
  const inChat = /^\/chat\/.+/.test(path);

  return (
    <div className="app-frame">
      <aside className="sidebar" aria-label="Navigasi">
        <Link href="/" className="px-3 pb-5 pt-1">
          <Logo size={32} />
        </Link>
        {LINKS.map((l) => {
          const I = l.icon;
          return (
            <Link key={l.href} href={l.href} className="side-link" aria-current={active(path, l.href) ? "page" : undefined}>
              <I size={19} strokeWidth={active(path, l.href) ? 2.3 : 1.9} />
              {l.label}
              {l.href === "/chat" && unread > 0 && <span className="tab-badge">{unread}</span>}
            </Link>
          );
        })}
        <div className="mt-4 grid gap-2 px-1">
          <Link href="/need/new" className="cta cta-sm !w-full">
            <span className="cta-shine" aria-hidden="true" />
            <Plus size={17} />
            <span>Posting kebutuhan</span>
          </Link>
          <Link href="/me/services/new" className="btn btn-block">
            <Store size={16} /> Tawarkan jasa
          </Link>
        </div>
        <div className="mt-auto panel p-3 text-[12px]">
          <div className="label mb-1">Masuk sebagai</div>
          <b className="text-[13.5px]">{persona.name}</b>
          <div className="muted">{role === "requester" ? "Peminta jasa" : "Penyedia jasa"} · demo</div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand-mobile shrink-0">
              <Logo size={28} />
            </Link>
            <div className="hidden lg:block text-[13px] muted">
              {role === "requester" ? "Cari jasa di sekitarmu, atau posting kebutuhan." : "Lihat kebutuhan di sekitarmu dan tawarkan bantuan."}
            </div>
            <div className="flex items-center gap-2">
              <ModelPicker />
              <button className="icon-btn" aria-label={theme === "dark" ? "Mode terang" : "Mode gelap"} onClick={() => set("theme", theme === "dark" ? "light" : "dark")}>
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
              <I size={21} strokeWidth={on ? 2.3 : 1.8} />
              {l.label}
              {l.href === "/chat" && unread > 0 && <span className="tab-badge">{unread}</span>}
            </Link>
          );
        })}
      </nav>

      {!inChat && (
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
            <Plus size={26} strokeWidth={2.4} />
          </button>
        </>
      )}
      <Toast msg={toastMsg} />
    </div>
  );
}
