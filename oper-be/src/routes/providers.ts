import { Hono } from "hono";
import type { AreaCode } from "../domain";
import { parseProvider, saveProvider } from "../server/accounts";
import { InputError, toProvider } from "../server/catalog";
import { db } from "../server/db";
import { body, requireUser, type AuthEnv } from "./mw";

type ProviderRow = Parameters<typeof toProvider>[0] & { areas: AreaCode[] };

/** /api/providers: profil penyedia milik akun yang masuk. */
export const providers = new Hono<AuthEnv>()
  .use(requireUser)
  .get("/me", async (c) => {
    const d = await db();
    const [p] = await d.q<ProviderRow>(`SELECT * FROM providers WHERE user_id = $1`, [c.var.user.id]);
    return c.json({ provider: p ? { ...toProvider(p), areas: p.areas } : null });
  })
  /** Buat/perbarui profil. Tidak ada nomor WA: percakapan lewat chat Oper. */
  .put("/me", async (c) => {
    const me = c.var.user;
    try {
      const input = parseProvider(await body<Record<string, unknown>>(c));
      const d = await db();
      await saveProvider(d.q, me.id, me.providerId, input);
      const [p] = await d.q<ProviderRow>(`SELECT * FROM providers WHERE user_id = $1`, [me.id]);
      return c.json({ provider: { ...toProvider(p), areas: p.areas } });
    } catch (e) {
      if (e instanceof InputError) return c.json({ error: e.message, field: e.field }, 422);
      throw e;
    }
  });
