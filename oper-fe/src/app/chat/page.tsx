"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { timeAgo } from "@oper/be/domain";
import { Avatar, Empty } from "@/components/ui";
import { useStore } from "@/lib/store";

const preview = (c: ReturnType<typeof useStore>["convs"][number]) => {
  const m = [...c.messages].reverse().find((x) => x.kind !== "system") ?? c.messages[c.messages.length - 1];
  if (!m) return "";
  if (m.kind === "need_card") return "📋 Kartu kebutuhan";
  if (m.kind === "quote") return "💬 Kartu penawaran";
  return (m.from === "me" ? "Kamu: " : "") + (m.text ?? "");
};

export default function ChatList() {
  const { convs, allServices, role } = useStore();
  return (
    <div className="page pt-5">
      <h1 className="h1">Chat</h1>
      <p className="muted text-[13.5px] mt-1">{role === "requester" ? "Percakapan dengan penyedia jasa." : "Percakapan dengan peminta yang kamu bantu."}</p>
      {convs.length === 0 ? (
        <div className="mt-6">
          <Empty icon={<MessageCircle size={26} />} title="Belum ada percakapan">
            <p className="muted text-[13.5px] mt-1 mb-4">{role === "requester" ? "Buka profil jasa lalu tekan Chat, atau posting kebutuhan." : "Buka tab Sekitar lalu tekan Tawarkan bantuan."}</p>
            <Link href={role === "requester" ? "/search" : "/feed"} className="btn">
              {role === "requester" ? "Cari jasa" : "Buka Sekitar"}
            </Link>
          </Empty>
        </div>
      ) : (
        <div className="mt-4 grid gap-1 stagger">
          {convs.map((c) => {
            const svc = allServices.find((s) => s.id === c.serviceId);
            const job = c.job?.status;
            return (
              <Link key={c.id} href={`/chat/${c.id}`} className="conv-row">
                <Avatar name={c.otherName} size={48} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <b className="truncate text-[15px]">{c.otherName}</b>
                    {c.needId && <span className="pill pill-info !py-0.5">Butuh</span>}
                    {job && <span className={`pill !py-0.5 ${job === "done" ? "pill-success" : "pill-brand"}`}>{{ agreed: "Disepakati", in_progress: "Dikerjakan", done: "Selesai", cancelled: "Batal" }[job]}</span>}
                  </div>
                  <div className="text-[12px] muted truncate">{svc?.title ?? "Postingan Butuh"}</div>
                  <div className={`text-[13.5px] truncate ${c.unread ? "font-bold text-[var(--ink)]" : "muted"}`}>{preview(c)}</div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-[11px] muted">{timeAgo(c.lastAt)}</span>
                  {c.unread > 0 && <span className="tab-badge !static">{c.unread}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
