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
