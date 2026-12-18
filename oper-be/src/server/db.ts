import { mkdirSync } from "node:fs";
import path from "node:path";
import { SCHEMA_SQL } from "../db/schema";
import { seedDatabase } from "./seed";

/**
 * Satu antarmuka query untuk dua driver:
 * - DATABASE_URL diisi (Neon/Postgres): driver `postgres`.
 * - Tidak diisi: PGlite (Postgres di dalam proses, disimpan ke folder lokal) supaya bisa langsung diuji.
 *   Di Vercel tanpa DATABASE_URL, data PGlite hilang saat instance berganti: untuk deploy WAJIB isi DATABASE_URL.
 */
export type Query = <T = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<T[]>;
export type Db = { q: Query; tx<T>(fn: (q: Query) => Promise<T>): Promise<T>; kind: "postgres" | "pglite" };

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { prepare: false, max: 3, idle_timeout: 20, onnotice: () => {} });
    const q: Query = async (text, params = []) => (await sql.unsafe(text, params as never[])) as never;
    return {
      kind: "postgres",
      q,
      tx: (fn) => sql.begin((t) => fn(async (text, params = []) => (await t.unsafe(text, params as never[])) as never)) as never,
    };
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR ?? (process.env.VERCEL ? "/tmp/oper-pglite" : path.join(process.cwd(), ".data", "pglite"));
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  const q: Query = async (text, params = []) => (await db.query(text, params)).rows as never;
  return {
    kind: "pglite",
    q,
    tx: (fn) => db.transaction((t) => fn(async (text, params = []) => (await t.query(text, params)).rows as never)),
  };
}

const g = globalThis as unknown as { __operDb?: Promise<Db> };

/** Koneksi tunggal per proses; migrasi + seed berjalan sekali saat pertama dipakai. */
export function db(): Promise<Db> {
  if (!g.__operDb) {
    g.__operDb = (async () => {
      const d = await connect();
      for (const stmt of SCHEMA_SQL.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await d.q(stmt);
      await seedDatabase(d);
      return d;
    })().catch((e) => {
      g.__operDb = undefined;
      throw e;
    });
  }
  return g.__operDb;
}
