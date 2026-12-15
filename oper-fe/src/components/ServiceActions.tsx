"use client";

import { useRouter } from "next/navigation";
import { Bookmark, MessageCircle, ShoppingBag } from "lucide-react";
import type { Service } from "@oper/be/seed";
import { useStore } from "@/lib/store";

/** Aksi utama sebuah jasa: simpan sebagai preferensi, chat penjual, pesan sekarang. */
export function ServiceActions({ s, large = false, className = "" }: { s: Service; large?: boolean; className?: string }) {
  const router = useRouter();
  const { prefs, togglePref, openServiceChat, placeOrder, role, persona, isFull } = useStore();
  const full = isFull(s.id);
  const saved = prefs.includes(s.id);
  const mine = s.providerId === "me" || s.providerId === persona.providerId;
  const canBuy = !mine && role === "requester";
  return (
    <div className={`svc-actions${large ? " lg" : ""} ${className}`}>
      <button type="button" className={`icon-btn ${large ? "icon-btn-lg" : "icon-btn-sm"}${saved ? " on" : ""}`} aria-pressed={saved} onClick={() => togglePref(s.id)} aria-label={saved ? "Hapus dari preferensi" : "Simpan sebagai preferensi"} title={saved ? "Tersimpan sebagai preferensi" : "Simpan sebagai preferensi"}>
        <Bookmark size={large ? 18 : 16} fill={saved ? "currentColor" : "none"} />
      </button>
      <span className="flex-1" />
      {canBuy ? (
        <>
          <button type="button" className={`btn ${large ? "" : "btn-sm"}`} aria-label="Chat penjual" onClick={() => router.push(`/chat/${openServiceChat(s.id)}`)}>
            <MessageCircle size={large ? 17 : 15} /> <span className="btn-label">Chat</span>
          </button>
          <button
            type="button"
            className={`cta ${large ? "" : "cta-sm"}`}
            disabled={full}
            title={full ? "Penyedia menandai penuh hari ini. Chat dulu untuk jadwal lain." : undefined}
            onClick={() => {
              const id = placeOrder(s.id);
              if (id) router.push(`/order/${id}`);
            }}
          >
            <ShoppingBag size={large ? 17 : 15} />
            <span>{full ? "Penuh" : <>Pesan<span className="cta-more"> sekarang</span></>}</span>
          </button>
        </>
      ) : (
        <span className="text-xs muted">{mine ? "Ini jasamu" : "Ganti ke peran peminta untuk memesan"}</span>
      )}
    </div>
  );
}
