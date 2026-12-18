"use client";

import { useEffect, useMemo, useState } from "react";
import type { Field, Offer, OfferCard, OfferMsg, Pickup } from "@oper/be/agent/offers";
import { rupiah } from "@oper/be/domain";
import type { Conversation } from "@/lib/store";

export type { Field, Offer, Pickup };
export type OfferState = { hasReply: boolean; loading: boolean; offer: Offer | null };

export const isKnown = <T,>(f: Field<T> | undefined): f is { value: T; src: string } => !!f && !("unknown" in f);
const U = { unknown: true } as const;

/** Balasan penyedia untuk satu Tanya: pesan teks + kartu penawaran terakhir sejak pertanyaan dikirim. */
function inputOf(conv: Conversation | undefined, since: number): { messages: OfferMsg[]; card: OfferCard | null } {
  if (!conv) return { messages: [], card: null };
  const messages = conv.messages.filter((m) => m.from === "them" && m.kind === "text" && m.at >= since && m.text).map((m) => ({ id: m.id, text: m.text! }));
  const q = conv.quotes.filter((x) => x.from === "them" && x.at >= since).at(-1);
  return { messages, card: q ? { id: q.id, price: q.price, unit: q.unit, when: q.when, note: q.note } : null };
}

/** Kalau server tidak bisa dihubungi: kartu penawaran tetap dipakai apa adanya, teks bebas dianggap belum terbaca. */
function cardOnly(card: OfferCard | null): Offer {
  const src = card ? `quote:${card.id}` : "";
  return {
    isOffer: !!card,
    reason: card ? null : "balasan belum bisa dibaca",
    total: card?.price != null ? { value: card.price, src } : U,
    unitPrice: U,
    qty: card?.unit ? { value: card.unit, src } : U,
    earliest: card?.when ? { value: card.when, src } : U,
    pickup: U,
    pickupFee: U,
    feeInTotal: false,
    includes: [],
    terms: card?.note ? { value: card.note, src } : U,
    engine: "card",
  };
}

const cache = new Map<string, Offer>();

/** AG-01 di klien: baca balasan tiap percakapan lewat /api/offers/extract; hasil di-cache per isi balasan. */
export function useOffers(convs: { convId: string; conv: Conversation | undefined }[], since: number, request: string, model: string): Map<string, OfferState> {
  const inputs = useMemo(() => convs.map(({ convId, conv }) => ({ convId, ...inputOf(conv, since) })), [convs, since]);
  const keyOf = (x: (typeof inputs)[number]) => JSON.stringify([model, request, x.card, x.messages.map((m) => m.id)]);
  const sig = inputs.map(keyOf).join("|");
  const [, bump] = useState(0);

  useEffect(() => {
    let stop = false;
    const todo = inputs.filter((x) => (x.messages.length || x.card) && !cache.has(keyOf(x)));
    if (!todo.length) return;
    // Tunggu sebentar: penyedia sering mengirim teks lalu kartu penawaran beruntun.
    const t = setTimeout(async () => {
      await Promise.all(
        todo.map(async (x) => {
          let offer: Offer;
          try {
            const r = await fetch("/api/offers/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ request, messages: x.messages, card: x.card, model }) });
            if (!r.ok) throw new Error(String(r.status));
            offer = (await r.json()) as Offer;
          } catch {
            offer = cardOnly(x.card);
          }
          cache.set(keyOf(x), offer);
        }),
      );
      if (!stop) bump((n) => n + 1);
    }, 1300);
    return () => {
      stop = true;
      clearTimeout(t);
    };
    // sig sudah mewakili isi inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const out = new Map<string, OfferState>();
  for (const x of inputs) {
    const hasReply = x.messages.length > 0 || !!x.card;
    const offer = cache.get(keyOf(x)) ?? null;
    out.set(x.convId, { hasReply, loading: hasReply && !offer, offer });
  }
  return out;
}

/** Total yang dibandingkan: total yang disebut + biaya jemput bila disebut terpisah. */
export function effectiveTotal(o: Offer): number | null {
  if (!isKnown(o.total)) return null;
  const fee = o.pickup && isKnown(o.pickup) && o.pickup.value === "extra" && isKnown(o.pickupFee) && !o.feeInTotal ? o.pickupFee.value : 0;
  return o.total.value + fee;
}

export function pickupText(o: Offer): string | null {
  if (!isKnown(o.pickup)) return null;
  if (o.pickup.value === "no") return "Tidak bisa, antar sendiri";
  if (o.pickup.value === "included") return "Termasuk";
  if (!isKnown(o.pickupFee)) return "Ada biaya, belum disebut";
  return `+${rupiah(o.pickupFee.value)}${o.feeInTotal ? ", sudah di total" : ", ditambahkan ke total"}`;
}

/** Ringkasan satu baris: "Rp35.000 untuk 5 kg, Besok sore". */
export function offerText(o: Offer): string {
  const total = effectiveTotal(o);
  const price = total != null ? rupiah(total) : isKnown(o.unitPrice) ? `${rupiah(o.unitPrice.value)} per satuan` : "total belum disebut";
  return [price + (isKnown(o.qty) ? ` untuk ${o.qty.value}` : ""), isKnown(o.earliest) ? o.earliest.value : null].filter(Boolean).join(", ");
}
