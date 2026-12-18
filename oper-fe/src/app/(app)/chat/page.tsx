"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Search, X } from "lucide-react";
import { timeAgo } from "@oper/be/domain";
import { Avatar, Empty } from "@/components/ui";
import { useStore } from "@/lib/store";

type Conv = ReturnType<typeof useStore>["convs"][number];

const preview = (c: Conv) => {
  const m = [...c.messages].reverse().find((x) => x.kind !== "system") ?? c.messages[c.messages.length - 1];
  if (!m) return "";
  if (m.kind === "need_card") return "Kartu kebutuhan";
  if (m.kind === "quote") return "Kartu penawaran";
  return (m.from === "me" ? "Kamu: " : "") + (m.text ?? "");
};

const JOB = { agreed: "Disepakati", in_progress: "Dikerjakan", done: "Selesai", cancelled: "Batal" } as const;

export default function ChatList() {
  const { convs, allServices, role, liveStatus, ready } = useStore();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "jobs">("all");
  const unreadCount = convs.filter((c) => c.unread > 0).length;
  const jobCount = convs.filter((c) => c.job && c.job.status !== "cancelled").length;

  const needle = q.trim().toLowerCase();
  const list = convs
    .filter((c) => (filter === "unread" ? c.unread > 0 : filter === "jobs" ? !!c.job && c.job.status !== "cancelled" : true))
    .filter((c) => {
      if (!needle) return true;
      const svc = allServices.find((s) => s.id === c.serviceId);
      return [c.otherName, svc?.title ?? "", ...c.messages.map((m) => m.text ?? "")].some((t) => t.toLowerCase().includes(needle));
    });

  return (
    <div className="page page-head">
      <h1 className="h1">Chat</h1>
      <p>{role === "requester" ? "Percakapan dengan penyedia jasa." : "Percakapan dengan peminta yang kamu bantu."}</p>

      {(!ready || liveStatus === "loading") && convs.length === 0 ? (
        <div className="mt-6 grid gap-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-16" />
          ))}
          <p className="text-sm muted text-center mt-1">Memuat percakapan…</p>
        </div>
      ) : convs.length === 0 ? (
        <div className="mt-6">
          <Empty icon={<MessageCircle size={26} />} title="Belum ada percakapan">
            <p className="muted text-base mt-2 mb-4">{role === "requester" ? "Buka profil jasa lalu tekan Chat, atau posting kebutuhan." : "Terima kebutuhan dari Inbox agen, chat dengan peminta muncul di sini."}</p>
            <Link href={role === "requester" ? "/search" : "/inbox"} className="btn">
              {role === "requester" ? "Cari jasa" : "Buka Inbox"}
            </Link>
          </Empty>
        </div>
      ) : (
        <>
          <label className="chat-search mt-6">
            <Search size={16} className="muted flex-none" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama, jasa, atau isi pesan" aria-label="Cari chat" />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Hapus pencarian" className="muted">
                <X size={15} />
              </button>
            )}
          </label>

          <div className="chat-filters mt-3" role="tablist" aria-label="Saring chat">
            {(
              [
                ["all", "Semua", null],
                ["unread", "Belum dibaca", unreadCount],
                ["jobs", "Pekerjaan", jobCount],
              ] as const
            ).map(([k, label, n]) => (
              <button key={k} role="tab" aria-selected={filter === k} className={`chat-filter${filter === k ? " on" : ""}`} onClick={() => setFilter(k)}>
                {label}
                {n ? <span className="muted">{n}</span> : null}
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <p className="muted text-base mt-6 text-center">Tidak ada chat yang cocok.</p>
          ) : (
            <ul className="wa-list mt-2">
              {list.map((c) => {
                const svc = allServices.find((s) => s.id === c.serviceId);
                const job = c.job?.status;
                return (
                  <li key={c.id}>
                    <Link href={`/chat/${c.id}`} className="wa-row">
                      <Avatar name={c.otherName} size={48} />
                      <div className="wa-row-main">
                        <div className="wa-row-line">
                          <b className="truncate">{c.otherName}</b>
                          <span className={`wa-time${c.unread ? " on" : ""}`}>{timeAgo(c.lastAt)}</span>
                        </div>
                        <div className="wa-row-line">
                          <span className={`truncate ${c.unread ? "text-[var(--ink)] font-medium" : "muted"}`}>{preview(c)}</span>
                          <span className="flex items-center gap-1 flex-none">
                            {job && <span className={`pill ${job === "done" ? "pill-success" : "pill-brand"}`}>{JOB[job]}</span>}
                            {c.unread > 0 && <span className="wa-unread">{c.unread}</span>}
                          </span>
                        </div>
                        <div className="wa-row-sub truncate">{svc?.title ?? "Postingan Butuh"}</div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
