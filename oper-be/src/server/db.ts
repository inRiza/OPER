import { SCHEMA_SQL } from "../db/schema";
import { seedDatabase } from "./seed";

/**
 * Koneksi Postgres (Neon) lewat driver `postgres`. DATABASE_URL wajib diisi, baik lokal maupun saat deploy.
 */
export type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;
export type Db = { q: Query; tx<T>(fn: (q: Query) => Promise<T>): Promise<T> };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi. Isi dengan URL Postgres (Neon) di oper-be/.env.");
  const postgres = (await import("postgres")).default;
  // Kode mengirim jsonb sebagai teks JSON (JSON.stringify) ke parameter ::jsonb. Serializer bawaan postgres.js
  // men-stringify ulang sehingga tersimpan sebagai string JSON (encode ganda). Teks diteruskan apa adanya.
  const json = { to: 3802, from: [114, 3802], serialize: (x: unknown) => (typeof x === "string" ? x : JSON.stringify(x)), parse: (x: string) => JSON.parse(x) };
  const sql = postgres(url, { prepare: false, max: 3, idle_timeout: 20, onnotice: () => {}, types: { json } as never });
  const q: Query = async (text, params = []) => (await sql.unsafe(text, params as never[])) as never;
  return {
    q,
    tx: (fn) => sql.begin((t) => fn(async (text, params = []) => (await t.unsafe(text, params as never[])) as never)) as never,
  };
}

// Kunci global sendiri (bukan __operDb: versi lama memakai nama itu untuk objek Firestore,
// dan proses next dev yang sudah berjalan masih bisa menyimpannya).
const g = globalThis as unknown as { __operSql?: Promise<Db>; __operSchema?: Promise<void>; __operSchemaSql?: string };

const migrate = async (d: Db) => {
  for (const stmt of SCHEMA_SQL.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await d.q(stmt);
};

/**
 * Perbaiki data jsonb yang terlanjur ter-encode ganda (mis. '"[\\"sekeloa\\"]"' alih-alih ["sekeloa"]) oleh
 * serializer lama. Hanya string yang isinya array/objek JSON; idempoten.
 */
const repairJson = async (d: Db) => {
  const cols = await d.q<{ t: string; c: string }>(
    `SELECT table_name AS t, column_name AS c FROM information_schema.columns WHERE table_schema = current_schema() AND data_type = 'jsonb'`,
  );
  for (const { t, c } of cols)
    await d.q(`UPDATE "${t}" SET "${c}" = ("${c}" #>> '{}')::jsonb WHERE jsonb_typeof("${c}") = 'string' AND left(ltrim("${c}" #>> '{}'), 1) IN ('[', '{')`);
};

const open = () =>
  (async () => {
    const d = await connect();
    await migrate(d);
    await repairJson(d);
    await seedDatabase(d);
    return d;
  })().catch((e) => {
    g.__operSql = undefined;
    throw e;
  });

/**
 * Koneksi tunggal per proses; migrasi + seed berjalan saat pertama dipakai.
 * Koneksi disimpan di globalThis supaya tidak dibuka ulang saat hot reload (next dev). Karena itu skema
 * diterapkan ulang bila SCHEMA_SQL berubah (semua pernyataannya idempoten), supaya kolom baru langsung ada.
 */
export async function db(): Promise<Db> {
  if (!g.__operSql) {
    g.__operSchemaSql = SCHEMA_SQL;
    g.__operSql = open();
  }
  let d = await g.__operSql;
  if (typeof d?.q !== "function") {
    // Isi global bukan koneksi kita: buka ulang.
    g.__operSchemaSql = SCHEMA_SQL;
    g.__operSql = open();
    d = await g.__operSql;
  }
  if (g.__operSchemaSql !== SCHEMA_SQL) {
    g.__operSchemaSql = SCHEMA_SQL;
    g.__operSchema = migrate(d).catch((e) => {
      g.__operSchemaSql = undefined;
      throw e;
    });
  }
  await g.__operSchema;
  return d;
}
