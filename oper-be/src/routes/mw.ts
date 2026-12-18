import type { Context } from "hono";
import { createMiddleware } from "hono/factory";
import { sessionUser, type SessionUser } from "../server/auth";

/** Variabel konteks Hono yang diisi middleware. */
export type AuthEnv = { Variables: { user: SessionUser } };

/** Wajib masuk: isi `c.var.user` atau balas 401. */
export const requireUser = createMiddleware<AuthEnv>(async (c, next) => {
  const user = await sessionUser(c.req.raw);
  if (!user) return c.json({ error: "Silakan masuk dulu." }, 401);
  c.set("user", user);
  await next();
});

/** Body JSON; body kosong/rusak dianggap objek kosong supaya validasi yang memberi pesan. */
export const body = <T extends object>(c: Context) => c.req.json<T>().catch(() => ({}) as T);

/**
 * Batas permintaan per IP (memori proses). Melindungi kuota model dari pemakaian berlebihan.
 * Satu instance Cloud Run = satu penghitung; cukup untuk prototipe.
 */
const hits = new Map<string, number[]>();
export function rateLimit(name: string, perMinute: number, perDay: number) {
  return createMiddleware(async (c, next) => {
    const ip = (c.req.header("x-forwarded-for")?.split(",")[0] ?? c.req.header("x-real-ip") ?? "lokal").trim();
    const key = `${name}:${ip}`;
    const now = Date.now();
    const list = (hits.get(key) ?? []).filter((t) => now - t < 86_400_000);
    const lastMinute = list.filter((t) => now - t < 60_000).length;
    if (lastMinute >= perMinute || list.length >= perDay) {
      const wait = lastMinute >= perMinute ? 60 : 3600;
      c.header("Retry-After", String(wait));
      return c.json({ error: "Terlalu banyak permintaan ke agen. Coba lagi sebentar lagi.", retryAfter: wait }, 429);
    }
    list.push(now);
    hits.set(key, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 86_400_000)) hits.delete(k);
    await next();
  });
}
