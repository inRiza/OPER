import { CONVS, META, db } from "@/server/firestore";

export const dynamic = "force-dynamic";

/** Kembalikan data demo ke awal (PRD BE-18): hapus semua percakapan live dan naikkan epoch supaya semua perangkat ikut bersih. */
export async function POST() {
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
    const epoch = Date.now();
    await db().collection(META).doc("demo").set({ epoch });
    return Response.json({ ok: true, removed, epoch });
  } catch (e) {
    console.error("demo reset", e);
    return Response.json({ error: "Server data tidak tersambung" }, { status: 503 });
  }
}
