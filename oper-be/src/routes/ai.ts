import { Hono } from "hono";
import { answerStream, type Source } from "../agent/assistant";
import { finderRuleAnswer, finderStream, type FinderProfile, type FinderSource } from "../agent/finder";
import { aiEnabled, aiReason, fallbackEnabled, resolveModel } from "../agent/llm";
import { guard, ruleAnswer } from "../agent/rules";
import { extractOffer, type OfferCard, type OfferMsg } from "../agent/offers";
import { checkRequest } from "../agent/request";
import { MAX_OUTPUT, checkScope, guardOutput, type ScopeKind } from "../agent/scope";
import { smartNeed, smartQuery } from "../agent/structured";
import { BANNED, CATEGORIES, type CategoryCode } from "../domain";
import { EMPTY_FILTERS } from "../search";
import { body, rateLimit } from "./mw";

/** Pemisah antara teks jawaban yang di-stream dan metadata JSON di akhir (kutipan, mode mesin). */
const SEP = "\u001e";
type Turn = { role: "user" | "assistant"; content: string };

/** Riwayat dari klien: hanya peran user/assistant, dipotong, dan giliran yang melanggar guardrail dibuang. */
const cleanHistory = (h: Turn[] | undefined) =>
  (Array.isArray(h) ? h : [])
    .filter((x) => x && (x.role === "user" || x.role === "assistant") && typeof x.content === "string")
    .map((x) => ({ role: x.role, content: x.content.slice(0, 1500) }))
    .filter((x) => checkScope(x.content).ok);

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Balasan penolakan dari guardrail, di-stream seperti jawaban biasa. Model tidak dipanggil. */
async function* refuse(reply: string) {
  for (const tok of reply.split(/(\s+)/)) {
    yield tok;
    await sleep(14);
  }
}

/**
 * Stream teks dari generator; kalau AI gagal sebelum ada teks, pakai jawaban aturan.
 * Stream dihentikan bila melewati batas panjang. Di akhir selalu kirim SEP + JSON:
 * teks final setelah guard angka (guard) dan guard keluaran (guardOutput), mesin yang dipakai,
 * apa saja yang disaring, dan jenis penolakan bila permintaan diblokir.
 */
function streamAnswer(gen: () => AsyncIterable<string>, fallback: () => string, sources: { n: number }[], mode: "ai" | "rules", blocked?: ScopeKind) {
  const enc = new TextEncoder();
  const citable = sources.map((s) => s.n);
  const stream = new ReadableStream({
    async start(ctrl) {
      let full = "";
      let used = mode;
      let error = false;
      try {
        for await (const t of gen()) {
          full += t;
          ctrl.enqueue(enc.encode(t));
          if (full.length > MAX_OUTPUT + 200) break;
        }
      } catch (e) {
        console.warn(`[ai] stream gagal (${mode}):`, e instanceof Error ? e.message : e);
        if (!fallbackEnabled()) {
          // Tanpa fallback: laporkan kegagalan Gemini, jangan ganti dengan jawaban aturan.
          error = true;
          const msg = `${full ? "\n\n" : ""}Maaf, agen AI belum bisa menjawab: ${aiReason(e)}. Coba kirim lagi sebentar.`;
          full += msg;
          ctrl.enqueue(enc.encode(msg));
        } else if (!full) {
          try {
            full = fallback();
          } catch (err) {
            console.error("jawaban aturan gagal", err);
            full = "Maaf, agen belum bisa menjawab sekarang. Coba ulangi sebentar lagi.";
          }
          used = "rules";
          ctrl.enqueue(enc.encode(full));
        }
      }
      let meta: object;
      try {
        const g = guard(full, sources as Parameters<typeof guard>[1]);
        const o = guardOutput(g.text, citable);
        meta = error ? { text: full, flagged: false, filtered: [], blocked: null, mode: "ai", error: true } : { text: o.text, flagged: g.flagged, filtered: o.filtered, blocked: blocked ?? null, mode: full ? used : "rules" };
      } catch (e) {
        console.error("guard gagal", e);
        meta = { text: full, flagged: false, filtered: [], blocked: blocked ?? null, mode: "rules" };
      }
      ctrl.enqueue(enc.encode(SEP + JSON.stringify(meta)));
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}

/** /api: agen cari, bantuan agen, parse kueri, dan kartu kebutuhan. */
/** Catatan kebutuhan dari klien: dipendekkan; dibuang bila berisi perintah ke agen atau jasa terlarang. */
const profileNote = (v: unknown) => {
  if (typeof v !== "string" || !v.trim()) return null;
  const note = v.replace(/\s+/g, " ").trim().slice(0, 200);
  const s = checkScope(note);
  return s.ok || s.kind === "offtopic" ? note : null;
};

export const ai = new Hono()
  // Batas permintaan per IP untuk semua endpoint yang bisa memanggil model.
  .use("/agent", rateLimit("chat", 20, 300))
  .use("/assistant", rateLimit("chat", 20, 300))
  .use("/search", rateLimit("parse", 30, 500))
  .use("/need-card", rateLimit("parse", 30, 500))
  .use("/ask/check", rateLimit("parse", 30, 500))
  .use("/offers/extract", rateLimit("extract", 60, 1000))
  /** Kalimat pencarian → filter terstruktur. */
  .post("/search", async (c) => {
    const { q, model } = await body<{ q?: string; model?: string }>(c);
    if (!q || typeof q !== "string" || q.length > 300) return c.json({ error: "Kueri tidak valid" }, 400);
    const scope = checkScope(q);
    // Di luar cakupan: tidak memanggil model; filter kosong, Agen Cari yang menjelaskan penolakannya.
    if (!scope.ok) return c.json({ filters: { ...EMPTY_FILTERS, q }, mode: "guard", blocked: scope.kind });
    return c.json(await smartQuery(q, resolveModel(model)));
  })
  /** Agen Cari: rekomendasi dari kandidat jasa (stream). */
  .post("/agent", async (c) => {
    const b = await body<{ message?: string; history?: Turn[]; sources?: FinderSource[]; place?: string; model?: string; profile?: FinderProfile }>(c);
    const message = b.message?.slice(0, 500);
    if (!message) return c.json({ error: "Pesan kosong" }, 400);
    const sources = (b.sources ?? []).slice(0, 8);
    const place = String(b.place ?? "lokasimu").slice(0, 60);
    const model = resolveModel(b.model);
    const scope = checkScope(message);
    if (!scope.ok) return streamAnswer(() => refuse(scope.reply), () => scope.reply, [], "rules", scope.kind);
    return streamAnswer(
      () => finderStream(message, cleanHistory(b.history), sources, place, model, { interests: (Array.isArray(b.profile?.interests) ? b.profile.interests : []).slice(0, 5).map(String), pickupPref: b.profile?.pickupPref ?? null, note: profileNote(b.profile?.note) }),
      () => finderRuleAnswer(message, sources, place),
      sources,
      aiEnabled(model) ? "ai" : "rules",
    );
  })
  /** Bantuan agen: jawab hanya dari isian penyedia (knowledge base), berkutipan (stream). */
  .post("/assistant", async (c) => {
    const b = await body<{ question?: string; history?: Turn[]; sources?: Source[]; model?: string }>(c);
    const question = b.question?.slice(0, 500);
    if (!question) return c.json({ error: "Pertanyaan kosong" }, 400);
    const sources = (b.sources ?? []).slice(0, 10);
    const model = resolveModel(b.model);
    const scope = checkScope(question);
    if (!scope.ok) return streamAnswer(() => refuse(scope.reply), () => scope.reply, [], "rules", scope.kind);
    return streamAnswer(
      () => answerStream(question, cleanHistory(b.history), sources, model),
      () => ruleAnswer(question, sources),
      sources,
      aiEnabled(model) ? "ai" : "rules",
    );
  })
  /** Teks kebutuhan bebas → kartu kebutuhan terstruktur. */
  .post("/need-card", async (c) => {
    const { text, model } = await body<{ text?: string; model?: string }>(c);
    if (!text || typeof text !== "string" || text.length > 600) return c.json({ error: "Teks tidak valid" }, 400);
    const scope = checkScope(text);
    if (!scope.ok) return c.json({ error: scope.kind === "banned" ? "Kebutuhan ini termasuk jasa yang tidak diizinkan di Oper." : scope.reply, blocked: scope.kind }, 422);
    return c.json(await smartNeed(text, resolveModel(model)));
  })
  /** AG-01: balasan penyedia (+ kartu penawaran) → penawaran terstruktur, atau "bukan penawaran". */
  .post("/offers/extract", async (c) => {
    const b = await body<{ request?: string; messages?: OfferMsg[]; card?: OfferCard | null; model?: string }>(c);
    const messages = (Array.isArray(b.messages) ? b.messages : [])
      .filter((m) => m && typeof m.id === "string" && typeof m.text === "string")
      .slice(-8)
      .map((m) => ({ id: m.id.slice(0, 64), text: m.text.slice(0, 1000) }));
    const card = b.card && typeof b.card.id === "string" ? { id: b.card.id.slice(0, 64), price: typeof b.card.price === "number" ? b.card.price : null, unit: b.card.unit ? String(b.card.unit).slice(0, 40) : null, when: b.card.when ? String(b.card.when).slice(0, 40) : null, note: b.card.note ? String(b.card.note).slice(0, 200) : null } : null;
    if (!messages.length && !card) return c.json({ error: "Belum ada balasan" }, 400);
    return c.json(await extractOffer({ request: String(b.request ?? "").slice(0, 500), messages, card }, resolveModel(b.model)));
  })
  /** AG-02: cek kelengkapan pesan sebelum Tanya ≤3 (maks 2 pertanyaan) + buang budget. */
  .post("/ask/check", async (c) => {
    const b = await body<{ text?: string; category?: string; model?: string }>(c);
    if (!b.text || typeof b.text !== "string" || b.text.length > 600) return c.json({ error: "Teks tidak valid" }, 400);
    // Pesan ini dikirim ke penyedia: jasa terlarang ditolak sebelum terkirim.
    if (BANNED.test(b.text)) return c.json({ error: "Permintaan ini termasuk jasa yang tidak diizinkan di Oper.", blocked: "banned" }, 422);
    const category = CATEGORIES.some((x) => x.code === b.category) ? (b.category as CategoryCode) : null;
    return c.json(await checkRequest(b.text, category, resolveModel(b.model)));
  });
