import { Hono } from "hono";
import { mergeLive, validLive, type LiveConv } from "../live";
import { db } from "../server/db";
import { body } from "./mw";

const offline = { error: "Server data tidak tersambung" };

// Epoch demo di-cache sebentar di memori supaya tiap polling tidak membaca baris tambahan.
let epochCache: { v: number; at: number } | null = null;
async function epoch() {
  if (epochCache && Date.now() - epochCache.at < 5000) return epochCache.v;
  const d = await db();
  const [row] = await d.q<{ value: number }>(`SELECT value FROM live_meta WHERE key = 'demo'`);
  const v = row?.value ?? 0;
  epochCache = { v, at: Date.now() };
  return v;
}

/** /api/live: percakapan yang dibagi peminta dan penyedia live (Postgres/Neon). */
export const live = new Hono()
  /** Percakapan yang berubah sejak `since` untuk peminta `req` dan/atau penyedia `prov`. */
  .get("/", async (c) => {
    const r = c.req.query("req") ?? "";
    const p = c.req.query("prov") ?? "";
    const since = Number(c.req.query("since") || 0) || 0;
    if (!r && !p) return c.json({ error: "Identitas kosong" }, 400);
    try {
      const d = await db();
      const rows = await d.q<{ data: LiveConv; updated_at: number }>(
        `SELECT data, updated_at FROM live_convs WHERE updated_at > $1 AND (requester_id = $2 OR provider_id = $3) ORDER BY updated_at LIMIT 100`,
        [since, r, p],
      );
      const convs = rows.map((x) => ({ ...x.data, updatedAt: x.updated_at }));
      const cursor = rows.length ? rows[rows.length - 1].updated_at : since;
      return c.json({ convs, cursor, epoch: await epoch() });
    } catch (e) {
      console.error("live GET", e);
      return c.json(offline, 503);
    }
  })
  /** Simpan perubahan satu percakapan. Dikunci per percakapan supaya penerimaan penawaran tidak bisa dobel. */
  .post("/", async (c) => {
    const b = await body<{ conv?: unknown }>(c);
    if (!validLive(b.conv)) return c.json({ error: "Data percakapan tidak valid" }, 400);
    const incoming = b.conv;
    try {
      const d = await db();
      const out = await d.tx(async (q) => {
        await q(`SELECT pg_advisory_xact_lock(hashtext($1))`, [incoming.id]);
        const [row] = await q<{ data: LiveConv; updated_at: number }>(`SELECT data, updated_at FROM live_convs WHERE id = $1`, [incoming.id]);
        const server = row ? { ...row.data, updatedAt: row.updated_at } : null;
        if (server && (server.requesterId !== incoming.requesterId || server.providerId !== incoming.providerId)) return { status: 403 as const };
        const { conv, rejected } = mergeLive(server, incoming);
        const updatedAt = Math.max(Date.now(), (server?.updatedAt ?? 0) + 1);
        const saved = { ...conv, updatedAt };
        await q(
          `INSERT INTO live_convs (id, requester_id, provider_id, data, updated_at) VALUES ($1,$2,$3,$4::jsonb,$5)
           ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
          [saved.id, saved.requesterId, saved.providerId, JSON.stringify(saved), updatedAt],
        );
        return { status: 200 as const, conv: saved, rejected };
      });
      if (out.status !== 200) return c.json({ error: "Bukan percakapanmu" }, 403);
      return c.json(out);
    } catch (e) {
      console.error("live POST", e);
      return c.json(offline, 503);
    }
  });

/** /api/demo: kembalikan data demo ke awal (PRD BE-18) di semua perangkat. */
export const demo = new Hono().post("/reset", async (c) => {
  try {
    const d = await db();
    const at = Date.now();
    const removed = await d.tx(async (q) => {
      const rows = await q<{ id: string }>(`DELETE FROM live_convs RETURNING id`);
      await q(`INSERT INTO live_meta (key, value) VALUES ('demo', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [at]);
      return rows.length;
    });
    epochCache = null;
    return c.json({ ok: true, removed, epoch: at });
  } catch (e) {
    console.error("demo reset", e);
    return c.json(offline, 503);
  }
});
