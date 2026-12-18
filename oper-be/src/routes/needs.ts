import { Hono } from "hono";
import { InputError } from "../server/catalog";
import { db } from "../server/db";
import { createNeed, createRun, ensureProvider, inbox, listRuns, offer, parseNeed, parseRun, postNow } from "../server/needs";
import { body, requireUser, type AuthEnv } from "./mw";

/** Id penyedia akun ini (dibuat otomatis untuk penyedia baru tanpa layanan). */
const providerOf = async (c: { var: { user: AuthEnv["Variables"]["user"] } }) => ensureProvider((await db()).q, c.var.user);
const NOT_PROVIDER = { error: "Fitur ini khusus akun penyedia jasa." };

const inputError = (e: unknown) => (e instanceof InputError ? { error: e.message, field: e.field } : null);

/** /api/needs: broadcast kebutuhan peminta, inbox penyedia (acc manual), dan jadwal agen pencari kerja. */
export const needs = new Hono<AuthEnv>()
  .use("*", requireUser)
  /** Peminta memposting (sekarang atau terjadwal) kebutuhan ke penyedia sekitar. */
  .post("/", async (c) => {
    try {
      const d = await db();
      const id = await createNeed(d.q, c.var.user, parseNeed(await body<Record<string, unknown>>(c), c.var.user));
      return c.json({ id, seriesId: id }, 201);
    } catch (e) {
      const err = inputError(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  /** Posting sekarang: kemunculan terjadwal berikutnya dari seri ini langsung tayang. */
  .patch("/series/:sid", async (c) => {
    const d = await db();
    const id = await postNow(d, c.req.param("sid"), c.var.user.id);
    return id ? c.json({ id }) : c.json({ error: "Jadwal tidak ditemukan." }, 404);
  })
  /** Hapus jadwal: kemunculan yang belum tayang dibatalkan dan seri berhenti berulang. Yang sudah tayang tetap. */
  .delete("/series/:sid", async (c) => {
    const d = await db();
    const sid = c.req.param("sid");
    const who = c.var.user.id;
    await d.q(`UPDATE needs SET status = 'cancelled' WHERE series_id = $1 AND requester_id = $2 AND status = 'open' AND post_at > now()`, [sid, who]);
    await d.q(`UPDATE needs SET weekly = false WHERE series_id = $1 AND requester_id = $2`, [sid, who]);
    return c.json({ ok: true });
  })
  /** Inbox penyedia: broadcast yang cocok dan sudah "ditemukan" agen sesuai jadwalnya. */
  .get("/inbox", async (c) => {
    const pid = await providerOf(c);
    if (!pid) return c.json(NOT_PROVIDER, 403);
    const d = await db();
    return c.json(await inbox(d.q, pid), 200, { "Cache-Control": "no-store" });
  })
  /** Acc manual: kirim penawaran (membuka chat) atau lewati. */
  .post("/:id/respond", async (c) => {
    const me = c.var.user;
    const pid = await providerOf(c);
    if (!pid) return c.json(NOT_PROVIDER, 403);
    const b = await body<{ action?: string; price?: unknown; when?: unknown; note?: unknown }>(c);
    const d = await db();
    const id = c.req.param("id");
    if (b.action === "skip") {
      await d.q(`INSERT INTO need_responses (need_id, provider_id, action) SELECT id, $2, 'skip' FROM needs WHERE id = $1 ON CONFLICT DO NOTHING`, [id, pid]);
      return c.json({ ok: true });
    }
    if (b.action !== "offer") return c.json({ error: "Aksi tidak dikenal." }, 400);
    const price = typeof b.price === "number" && b.price >= 1000 && b.price <= 50_000_000 ? Math.round(b.price) : null;
    if (price == null) return c.json({ error: "Harga Rp1.000–Rp50.000.000.", field: "price" }, 422);
    const when = typeof b.when === "string" ? b.when.trim().slice(0, 60) || null : null;
    const note = typeof b.note === "string" ? b.note.trim().slice(0, 300) || null : null;
    const [p] = await d.q<{ name: string }>(`SELECT name FROM providers WHERE id = $1`, [pid]);
    try {
      return c.json(await d.tx((q) => offer(q, pid, p?.name ?? me.name, id, { price, when, note })), 201);
    } catch (e) {
      const err = inputError(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  /** Sesi agen pencari kerja milik penyedia (seperti cron: mulai di jam tertentu, berjalan selama durasinya). */
  .get("/agent-runs", async (c) => {
    const pid = await providerOf(c);
    if (!pid) return c.json(NOT_PROVIDER, 403);
    const d = await db();
    return c.json({ runs: await listRuns(d.q, pid) }, 200, { "Cache-Control": "no-store" });
  })
  .post("/agent-runs", async (c) => {
    const pid = await providerOf(c);
    if (!pid) return c.json(NOT_PROVIDER, 403);
    try {
      const run = parseRun(await body<Record<string, unknown>>(c));
      const d = await db();
      const id = await createRun(d.q, pid, run);
      return c.json({ run: { ...run, id } }, 201);
    } catch (e) {
      const err = inputError(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  /** Mulai sekarang: sesi langsung berjalan selama durasinya (mingguan: jadwal berikutnya ikut jam ini). */
  .post("/agent-runs/:id/start", async (c) => {
    const pid = await providerOf(c);
    const d = await db();
    const rows = await d.q(`UPDATE agent_runs SET start_at = now() WHERE id = $1 AND provider_id = $2 RETURNING id`, [c.req.param("id"), pid]);
    return rows.length ? c.json({ ok: true }) : c.json({ error: "Jadwal agen tidak ditemukan." }, 404);
  })
  .delete("/agent-runs/:id", async (c) => {
    const pid = await providerOf(c);
    const d = await db();
    await d.q(`DELETE FROM agent_runs WHERE id = $1 AND provider_id = $2`, [c.req.param("id"), pid]);
    return c.json({ ok: true });
  });
