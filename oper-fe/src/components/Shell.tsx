"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, CalendarDays, CalendarPlus, ChevronDown, ChevronRight, Home, Inbox, LogOut, MessageCircle, PanelLeftClose, Play, PanelLeftOpen, Plus, RotateCcw, Search, User } from "lucide-react";
import { areaShort } from "@oper/be/domain";
import { useStore } from "@/lib/store";
import { Logo } from "./Logo";
import { Avatar, Sheet, Toast } from "./ui";
import { usePendingOrders } from "./AgentInbox";

type NavLink = { href: string; label: string; icon: typeof Home };
// Peminta mencari & memesan jasa; penyedia menerima kerja lewat inbox agen.
const REQUESTER_LINKS: NavLink[] = [
  { href: "/beranda", label: "Beranda", icon: Home },
  { href: "/search", label: "Cari", icon: Search },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/me", label: "Saya", icon: User },
];
const PROVIDER_LINKS: NavLink[] = [
  { href: "/beranda", label: "Beranda", icon: Home },
  { href: "/search", label: "Cari", icon: Search },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/me", label: "Saya", icon: User },
];

const TITLES: [RegExp, string][] = [
  [/^\/beranda/, "Beranda"],
  [/^\/search/, "Cari"],
  [/^\/s\//, "Profil jasa"],
  [/^\/order/, "Pesanan"],
  [/^\/inbox/, "Inbox"],
  [/^\/chat/, "Chat"],
  [/^\/agenda/, "Agenda"],
  [/^\/p\//, "Profil penyedia"],
  [/^\/need\/new/, "Posting kebutuhan"],
  [/^\/me\/services\/new/, "Tawarkan jasa"],
  [/^\/me\/kelola/, "Kelola halaman"],
  [/^\/me/, "Akun saya"],
];

const active = (path: string, href: string) => (href === "/beranda" ? path === "/beranda" : path.startsWith(href) || (href === "/search" && path.startsWith("/s/")) || (href === "/me" && path.startsWith("/order")));

function UserMenu() {
  const { persona, role, area, signOut, resetDemo, resetting } = useStore();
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
              <span className="text-sm muted">{role === "requester" ? "Akun peminta jasa" : "Akun penyedia jasa"}</span>
            </div>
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
  const { unread, toastMsg, set, navCollapsed, role } = useStore();
  const LINKS = role === "provider" ? PROVIDER_LINKS : REQUESTER_LINKS;
  const [agentPick, setAgentPick] = useState(false);
  const orders = usePendingOrders().length;
  const router = useRouter();
  const goAgent = (mode: "now" | "later") => (setAgentPick(false), router.push(`/agenda?new=${mode}`));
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
              {l.href === "/inbox" && orders > 0 && <span className="tab-badge">{orders}</span>}
            </Link>
          );
        })}
        <div className="side-block mt-6 grid gap-2">
          {role === "provider" ? (
            <button className="cta cta-sm !w-full" title="Agen pencari kerja" aria-label="Agen pencari kerja" onClick={() => setAgentPick(true)}>
              <Bot size={16} />
              <span className="side-label">Agen pencari kerja</span>
            </button>
          ) : (
            <Link href="/need/new" className="cta cta-sm !w-full" title="Posting kebutuhan" aria-label="Posting kebutuhan">
              <Plus size={16} />
              <span className="side-label">Posting kebutuhan</span>
            </Link>
          )}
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
              <UserMenu />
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
              {l.href === "/inbox" && orders > 0 && <span className="tab-badge">{orders}</span>}
            </Link>
          );
        })}
      </nav>

      <Sheet open={agentPick} onClose={() => setAgentPick(false)} label="Agen pencari kerja" title={<b className="sheet-title">Agen pencari kerja</b>}>
        <div className="sheet-body grid gap-3">
          <p className="text-sm muted">Agen memeriksa kebutuhan peminta di sekitarmu. Yang cocok masuk ke Inbox untuk kamu terima atau lewati.</p>
          <button className="row-link card text-left" onClick={() => goAgent("now")}>
            <span className="row-ico">
              <Play size={16} />
            </span>
            <span className="flex-1">
              <span className="row-title">Cari sekarang</span>
              <span className="row-sub">Agen langsung mencari selama durasi yang kamu pilih</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </button>
          <button className="row-link card text-left" onClick={() => goAgent("later")}>
            <span className="row-ico">
              <CalendarPlus size={16} />
            </span>
            <span className="flex-1">
              <span className="row-title">Jadwalkan</span>
              <span className="row-sub">Pilih tanggal dan jam agen mulai mencari, bisa berulang tiap minggu</span>
            </span>
            <ChevronRight size={16} className="muted" />
          </button>
        </div>
      </Sheet>
      <Toast msg={toastMsg} />
    </div>
  );
}
