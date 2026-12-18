"use client";

import Link from "next/link";
import { Bot } from "lucide-react";
import { InboxList, useAgentInbox } from "@/components/AgentInbox";
import { Empty } from "@/components/ui";
import { useStore } from "@/lib/store";

/** Inbox penyedia: pesanan yang menunggu konfirmasi + kebutuhan cocok yang ditemukan agen. */
export default function InboxPage() {
  const { role } = useStore();
  const inbox = useAgentInbox();
  return (
    <div className="page page-narrow page-head">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="h1">Inbox</h1>
          <p>Pesanan dari peminta yang menekan Pesan sekarang menunggu konfirmasimu di sini, bersama kebutuhan yang ditemukan agen pencari kerja.</p>
        </div>
        {role === "provider" && (
          <Link href="/agenda?new=later" className="sq-btn sq-primary">
            <Bot size={16} /> Jadwalkan agen
          </Link>
        )}
      </div>
      {role !== "provider" || !inbox.enabled ? (
        <div className="mt-6">
          <Empty icon={<Bot size={24} />} title="Inbox khusus penyedia jasa">
            Masuk dengan akun penyedia jasa untuk menerima pesanan dan kebutuhan dari agen.
          </Empty>
        </div>
      ) : (
        <InboxList inbox={inbox} showEmptyOrders />
      )}
    </div>
  );
}
