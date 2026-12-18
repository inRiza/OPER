import { Hono } from "hono";
import { answerStream } from "../agent/assistant";
import { aiEnabled, resolveModel } from "../agent/llm";
import { guard } from "../agent/rules";
import { smartDraft } from "../agent/structured";
import { AREAS, BANNED, CATEGORIES, type AreaCode, type CategoryCode, type Slot } from "../domain";
import { FIELD_LABEL, completeness, faqSuggestions, hasField, previewQuestions } from "../kb";
import { publicSummary } from "../search";
import { registerProviders, type ExtraFee, type Service } from "../seed";
import { sessionUser } from "../server/auth";
import { InputError, loadCatalog, loadService, parseServiceInput, saveService } from "../server/catalog";
import { db } from "../server/db";
import { guardOutput } from "../agent/scope";
import { body, rateLimit, requireUser, type AuthEnv } from "./mw";

const isCategory = (v: unknown): v is CategoryCode => CATEGORIES.some((c) => c.code === v);
const inputError = (e: unknown) => (e instanceof InputError ? { error: e.message, field: e.field } : null);

/** Pemilik layanan; null = tidak ada, false = bukan milik akun ini. */
async function ownerOf(id: string, providerId: string | null) {
  const d = await db();
  const [row] = await d.q<{ provider_id: string }>(`SELECT provider_id FROM services WHERE id = $1`, [id]);
  if (!row) return null;
  return row.provider_id === providerId ? row.provider_id : false;
}

/** /api/services: katalog, terbitkan/ubah/jeda/hapus, dan bantuan pendaftaran (draf, FAQ, uji agen). */
export const services = new Hono<AuthEnv>()
  .use("/draft", rateLimit("parse", 30, 500))
  .use("/preview", rateLimit("chat", 20, 300))
  /** Katalog publik: semua layanan aktif + layanan milik pengguna yang sedang dijeda. */
  .get("/", async (c) => {
    const me = await sessionUser(c.req.raw).catch(() => null);
    const d = await db();
    return c.json(await loadCatalog(d.q, me?.providerId ?? null), 200, { "Cache-Control": "no-store" });
  })
  /** Terbitkan layanan baru. Hanya akun yang sudah punya profil penyedia. */
  .post("/", requireUser, async (c) => {
    const me = c.var.user;
    if (!me.providerId) return c.json({ error: "Lengkapi profil penyedia dulu.", field: "provider" }, 409);
    try {
      const input = parseServiceInput(await body<Record<string, unknown>>(c));
      const d = await db();
      const id = await saveService(d, me.providerId, input);
      return c.json({ service: await loadService(d.q, id) }, 201);
    } catch (e) {
      const err = inputError(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  /** Draf dari cerita bebas penyedia. Kontak disamarkan sebelum diproses. */
  .post("/draft", async (c) => {
    const { text, category, model } = await body<{ text?: string; category?: string; model?: string }>(c);
    if (!text || typeof text !== "string" || text.length > 1500) return c.json({ error: "Teks tidak valid" }, 400);
    if (BANNED.test(text)) return c.json({ error: "Jasa ini termasuk yang tidak diizinkan di Oper (mis. joki, obat keras, jual akun)." }, 422);
    return c.json(await smartDraft(text, isCategory(category) ? category : null, resolveModel(model)));
  })
  /** Usulan pertanyaan FAQ per kategori (bank tetap). Jawabannya SELALU diisi penyedia, tidak pernah oleh AI. */
  .post("/faq-suggest", async (c) => {
    const b = await body<{ category?: string; existing?: string[] }>(c);
    const cat = isCategory(b.category) ? b.category : null;
    return c.json({ questions: faqSuggestions(cat, Array.isArray(b.existing) ? b.existing : []).slice(0, 5), mode: "rules" });
  })
  /** Uji agen: jawab 3 pertanyaan contoh hanya dari draf, dengan mesin yang sama seperti Bantuan agen. */
  .post("/preview", requireUser, async (c) => {
    const me = c.var.user;
    const b = await body<{ draft?: Record<string, unknown>; providerName?: string; model?: string }>(c);
    const pid = `preview-${me.id}`;
    registerProviders([{ id: pid, name: (b.providerName ?? me.name).slice(0, 60), verified: false, completed: 0, recommendYes: 0, recommendTotal: 0, replyMin: null, joined: "" }]);
    const svc = draftService(b.draft ?? {}, pid);
    const source = { ...publicSummary(svc), n: 1, id: svc.id };
    const model = resolveModel(b.model);
    const answers = [];
    for (const item of previewQuestions(svc.category, svc)) {
      let text = "";
      try {
        for await (const t of answerStream(item.q, [], [source], model)) text += t;
      } catch {
        text = "";
      }
      const fin = guard(text || "Agen belum bisa menjawab sekarang.", [source]);
      answers.push({ q: item.q, a: guardOutput(fin.text, [1]).text, field: item.field ?? null, fieldLabel: item.field ? FIELD_LABEL[item.field] : null, missing: item.field ? !hasField(svc, item.field) : false });
    }
    return c.json({ answers, completeness: completeness(svc), mode: aiEnabled(model) ? "ai" : "rules" });
  })
  /** Ubah isian layanan, atau jeda/aktifkan (`{ status }`). Hanya pemilik. */
  .patch("/:id", requireUser, async (c) => {
    const id = c.req.param("id");
    const owner = await ownerOf(id, c.var.user.providerId);
    if (owner === null) return c.json({ error: "Layanan tidak ditemukan." }, 404);
    if (owner === false) return c.json({ error: "Hanya pemilik layanan yang bisa mengubahnya." }, 403);
    const b = await body<Record<string, unknown>>(c);
    const d = await db();
    try {
      if (b.status === "active" || b.status === "paused") {
        await d.q(`UPDATE services SET status = $2, updated_at = now() WHERE id = $1`, [id, b.status]);
        if (Object.keys(b).length === 1) return c.json({ service: await loadService(d.q, id) });
      }
      await saveService(d, owner, parseServiceInput(b), id);
      return c.json({ service: await loadService(d.q, id) });
    } catch (e) {
      const err = inputError(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  /** Hapus layanan (paket ikut terhapus). Hanya pemilik. */
  .delete("/:id", requireUser, async (c) => {
    const id = c.req.param("id");
    const owner = await ownerOf(id, c.var.user.providerId);
    if (owner === null) return c.json({ error: "Layanan tidak ditemukan." }, 404);
    if (owner === false) return c.json({ error: "Hanya pemilik layanan yang bisa menghapusnya." }, 403);
    const d = await db();
    await d.q(`DELETE FROM services WHERE id = $1`, [id]);
    return c.json({ ok: true });
  });

const list = <T>(v: unknown) => (Array.isArray(v) ? (v as T[]) : []);

/** Draf (belum tervalidasi) → objek layanan untuk diuji. Tidak disimpan ke mana pun. */
function draftService(d: Record<string, unknown>, providerId: string): Service {
  const pickup = d.pickup === "yes" ? true : d.pickup === "no" ? false : null;
  return {
    id: "preview",
    providerId,
    category: isCategory(d.category) ? d.category : "laundry",
    title: String(d.title ?? "Jasamu").slice(0, 80) || "Jasamu",
    description: String(d.description ?? "").slice(0, 300),
    areas: list<AreaCode>(d.areas).filter((a) => AREAS.some((x) => x.code === a)),
    schedule: Array.isArray(d.schedule) && d.schedule.length ? (d.schedule as Slot[]) : null,
    packages: list<Record<string, unknown>>(d.packages)
      .filter((p) => p && p.name)
      .map((p) => ({ name: String(p.name), priceMin: typeof p.priceMin === "number" ? p.priceMin : null, priceMax: typeof p.priceMax === "number" ? p.priceMax : null, unit: (p.unit as string) || null, includes: list<string>(p.includes), leadTime: (p.leadTime as string) || null })),
    pickup,
    pickupAreas: list<AreaCode>(d.pickupAreas),
    terms: (d.terms as string) || null,
    faq: list<{ q: string; a: string }>(d.faq).filter((f) => f && f.q && f.a),
    createdDaysAgo: 0,
    minOrder: (d.minOrder as string) || null,
    extraFees: d.extraFees === null || d.extraFees === undefined ? null : list<ExtraFee>(d.extraFees),
    notServed: list<string>(d.notServed),
    paymentMethods: list<string>(d.paymentMethods),
    aliases: list<string>(d.aliases),
    updatedAt: Date.now(),
  };
}
