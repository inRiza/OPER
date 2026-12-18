import { Hono } from "hono";
import { mergeLive, validLive, type LiveConv } from "../live";
import { CONVS, META, db } from "../server/firestore";
import { body } from "./mw";

const offline = { error: "Server data tidak tersambung" };

// Epoch demo di-cache sebentar di memori supaya tiap polling tidak membaca dokumen tambahan.
let epochCache: { v: number; at: number } | null = null;
async function epoch() {
  if (epochCache && Date.now() - epochCache.at < 5000) return epochCache.v;
  const snap = await db().collection(META).doc("demo").get();
  const v = (snap.data()?.epoch as number | undefined) ?? 0;
  epochCache = { v, at: Date.now() };
  return v;
}

/** /api/live: percakapan yang dibagi peminta dan penyedia (Firestore). */
export const live = new Hono()
  /** Percakapan yang berubah sejak `since` untuk peminta `req` dan/atau penyedia `prov`. */
  .get("/", async (c) => {
    const r = c.req.query("req");
    const p = c.req.query("prov");
    const since = Number(c.req.query("since") || 0) || 0;
    if (!r && !p) return c.json({ error: "Identitas kosong" }, 400);
    try {
      const snap = await db().collection(CONVS).where("updatedAt", ">", since).orderBy("updatedAt").limit(100).get();
      const convs = snap.docs.map((d) => d.data() as LiveConv).filter((x) => (r && x.requesterId === r) || (p && x.providerId === p));
      const cursor = snap.docs.length ? (snap.docs[snap.docs.length - 1].data().updatedAt as number) : since;
      return c.json({ convs, cursor, epoch: await epoch() });
    } catch (e) {
      console.error("live GET", e);
      return c.json(offline, 503);
    }
  })
  /** Simpan perubahan satu percakapan. Digabung di dalam transaksi supaya penerimaan penawaran tidak bisa dobel. */
  .post("/", async (c) => {
    const b = await body<{ conv?: unknown }>(c);
    if (!validLive(b.conv)) return c.json({ error: "Data percakapan tidak valid" }, 400);
    const incoming = b.conv;
    try {
      const ref = db().collection(CONVS).doc(incoming.id);
      const out = await db().runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const server = snap.exists ? (snap.data() as LiveConv) : null;
        if (server && (server.requesterId !== incoming.requesterId || server.providerId !== incoming.providerId)) return { status: 403 as const };
        const { conv, rejected } = mergeLive(server, incoming);
        const updatedAt = Math.max(Date.now(), (server?.updatedAt ?? 0) + 1);
        const saved = { ...conv, updatedAt };
        tx.set(ref, saved);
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
    const col = db().collection(CONVS);
    let removed = 0;
    for (;;) {
      const snap = await col.limit(200).get();
      if (snap.empty) break;
      const batch = db().batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      removed += snap.size;
    }
    const at = Date.now();
    await db().collection(META).doc("demo").set({ epoch: at });
    epochCache = null;
    return c.json({ ok: true, removed, epoch: at });
  } catch (e) {
    console.error("demo reset", e);
    return c.json(offline, 503);
  }
});
