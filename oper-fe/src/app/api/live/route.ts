import { CONVS, META, db } from "@/server/firestore";
import { mergeLive, validLive, type LiveConv } from "@/lib/live";

export const dynamic = "force-dynamic";

// Epoch demo di-cache sebentar di memori supaya tiap polling tidak membaca dokumen tambahan.
let epochCache: { v: number; at: number } | null = null;
async function epoch() {
  if (epochCache && Date.now() - epochCache.at < 5000) return epochCache.v;
  const snap = await db().collection(META).doc("demo").get();
  const v = (snap.data()?.epoch as number | undefined) ?? 0;
  epochCache = { v, at: Date.now() };
  return v;
}

/** Ambil percakapan yang berubah sejak `since` untuk peminta `req` dan/atau penyedia `prov`. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const r = u.searchParams.get("req");
  const p = u.searchParams.get("prov");
  const since = Number(u.searchParams.get("since") || 0) || 0;
  if (!r && !p) return Response.json({ error: "Identitas kosong" }, { status: 400 });
  try {
    const snap = await db().collection(CONVS).where("updatedAt", ">", since).orderBy("updatedAt").limit(100).get();
    const convs = snap.docs.map((d) => d.data() as LiveConv).filter((c) => (r && c.requesterId === r) || (p && c.providerId === p));
    const cursor = snap.docs.length ? (snap.docs[snap.docs.length - 1].data().updatedAt as number) : since;
    return Response.json({ convs, cursor, epoch: await epoch() });
  } catch (e) {
    console.error("live GET", e);
    return Response.json({ error: "Server data tidak tersambung" }, { status: 503 });
  }
}

/** Simpan perubahan satu percakapan. Digabung di dalam transaksi supaya penerimaan penawaran tidak bisa dobel. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { conv?: unknown } | null;
  if (!body || !validLive(body.conv)) return Response.json({ error: "Data percakapan tidak valid" }, { status: 400 });
  const incoming = body.conv;
  try {
    const ref = db().collection(CONVS).doc(incoming.id);
    const out = await db().runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const server = snap.exists ? (snap.data() as LiveConv) : null;
      if (server && (server.requesterId !== incoming.requesterId || server.providerId !== incoming.providerId))
        return { status: 403 as const };
      const { conv, rejected } = mergeLive(server, incoming);
      const updatedAt = Math.max(Date.now(), (server?.updatedAt ?? 0) + 1);
      const saved = { ...conv, updatedAt };
      tx.set(ref, saved);
      return { status: 200 as const, conv: saved, rejected };
    });
    if (out.status !== 200) return Response.json({ error: "Bukan percakapanmu" }, { status: out.status });
    return Response.json(out);
  } catch (e) {
    console.error("live POST", e);
    return Response.json({ error: "Server data tidak tersambung" }, { status: 503 });
  }
}
