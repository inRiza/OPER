import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { USER_SELECT, parseNeeds, parseProvider, saveProvider, toUser, type UserRow } from "../server/accounts";
import { clearCookie, sessionCookie } from "../server/auth";
import { InputError } from "../server/catalog";
import { db } from "../server/db";
import { checkPassword, hashPassword } from "../server/password";
import { body, requireUser, type AuthEnv } from "./mw";

const fail = (e: unknown) => (e instanceof InputError ? { error: e.message, field: e.field } : null);

/** /api/auth: daftar, masuk, keluar, akun aktif. Sesi di cookie httpOnly bertanda tangan. */
export const auth = new Hono<AuthEnv>()
  /**
   * Daftar dengan peran lebih dulu:
   * - peminta: { role: "requester", needs: { loc: {lat,lng} | area, interests[], pickupPref } }
   * - penyedia: { role: "provider", provider: { name, baseArea, areas[], replyMin, consent } }
   * Akun dan profil dibuat dalam satu transaksi; semua isian divalidasi sebelum ada yang disimpan.
   */
  .post("/register", async (c) => {
    const b = await body<{ name?: string; email?: string; password?: string; role?: string; needs?: Record<string, unknown>; provider?: Record<string, unknown> }>(c);
    if (b.role !== "requester" && b.role !== "provider") return c.json({ error: "Pilih peranmu dulu: mencari jasa atau menawarkan jasa.", field: "role" }, 422);
    const name = (b.name ?? "").trim().slice(0, 60);
    const email = (b.email ?? "").trim().toLowerCase();
    const password = b.password ?? "";
    try {
      const needs = b.role === "requester" ? parseNeeds(b.needs ?? {}) : null;
      const prov = b.role === "provider" ? parseProvider(b.provider ?? {}) : null;
      if (name.length < 2) throw new InputError("name", "Tulis nama tampilan minimal 2 huruf.");
      if (!/^\S+@\S+\.\S+$/.test(email)) throw new InputError("email", "Format email belum benar.");
      if (password.length < 8) throw new InputError("password", "Kata sandi minimal 8 karakter.");
      const d = await db();
      const [dup] = await d.q(`SELECT 1 FROM users WHERE email = $1`, [email]);
      if (dup) return c.json({ error: "Email ini sudah terdaftar. Silakan masuk.", field: "email" }, 409);
      const id = `u-${randomUUID().slice(0, 12)}`;
      const area = needs?.area ?? prov!.baseArea;
      await d.tx(async (q) => {
        // Lokasi akun: titik peminta, atau titik usaha penyedia (dipakai untuk jarak dari akun ini).
        const loc = needs?.loc ?? prov?.loc ?? null;
        await q(`INSERT INTO users (id, name, email, password_hash, role, area, interests, pickup_pref, lat, lng, needs_note) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11)`, [
          id,
          name,
          email,
          hashPassword(password),
          b.role,
          area,
          JSON.stringify(needs?.interests ?? []),
          needs?.pickupPref ?? null,
          loc?.lat ?? null,
          loc?.lng ?? null,
          needs?.note ?? null,
        ]);
        if (prov) await saveProvider(q, id, null, prov);
      });
      const [u] = await d.q<UserRow>(`${USER_SELECT} WHERE u.id = $1`, [id]);
      return c.json({ user: toUser(u) }, 201, { "Set-Cookie": sessionCookie(id) });
    } catch (e) {
      const err = fail(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  })
  .post("/login", async (c) => {
    const b = await body<{ email?: string; password?: string }>(c);
    const email = (b.email ?? "").trim().toLowerCase();
    const d = await db();
    const [u] = await d.q<UserRow & { password_hash: string }>(`${USER_SELECT} WHERE u.email = $1`, [email]);
    if (!u || !checkPassword(b.password ?? "", u.password_hash)) return c.json({ error: "Email dan kata sandi tidak cocok dengan akun Oper." }, 401);
    return c.json({ user: toUser(u) }, 200, { "Set-Cookie": sessionCookie(u.id) });
  })
  .post("/logout", (c) => c.json({ ok: true }, 200, { "Set-Cookie": clearCookie() }))
  .get("/me", requireUser, (c) => c.json({ user: c.var.user }))
  /** Ubah profil kebutuhan (area, kebutuhan yang sering, suka dijemput). */
  .patch("/me", requireUser, async (c) => {
    try {
      const me = c.var.user;
      const n = parseNeeds({ area: me.area, interests: me.interests, pickupPref: me.pickupPref, loc: me.loc, note: me.note, ...(await body<Record<string, unknown>>(c)) });
      const d = await db();
      await d.q(`UPDATE users SET area = $2, interests = $3::jsonb, pickup_pref = $4, lat = $5, lng = $6, needs_note = $7 WHERE id = $1`, [me.id, n.area, JSON.stringify(n.interests), n.pickupPref, n.loc?.lat ?? null, n.loc?.lng ?? null, n.note]);
      const [u] = await d.q<UserRow>(`${USER_SELECT} WHERE u.id = $1`, [c.var.user.id]);
      return c.json({ user: toUser(u) });
    } catch (e) {
      const err = fail(e);
      if (err) return c.json(err, 422);
      throw e;
    }
  });
