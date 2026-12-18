import { createHmac, timingSafeEqual } from "node:crypto";
import { USER_SELECT, toUser, type UserRow } from "./accounts";
import { db } from "./db";

/** Akun dan sesi di server. Cookie berisi `uid.exp.tanda` (HMAC-SHA256), httpOnly. */
export const COOKIE = "oper_session";
const MAX_AGE = 60 * 60 * 24 * 14;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET belum diisi. Tambahkan di environment variable sebelum deploy.");
  return "oper-dev-secret-jangan-dipakai-di-produksi";
}

const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export function sessionCookie(uid: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const v = `${uid}.${exp}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${v}.${sign(v)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secure}`;
}

export const clearCookie = () => `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

function readUid(req: Request): string | null {
  const raw = req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  if (!raw) return null;
  const [uid, exp, sig] = raw.split(".");
  if (!uid || !exp || !sig) return null;
  const want = sign(`${uid}.${exp}`);
  if (want.length !== sig.length || !timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  return uid;
}

export type SessionUser = ReturnType<typeof toUser>;

export async function sessionUser(req: Request): Promise<SessionUser | null> {
  const uid = readUid(req);
  if (!uid) return null;
  const d = await db();
  const [u] = await d.q<UserRow>(`${USER_SELECT} WHERE u.id = $1`, [uid]);
  return u ? toUser(u) : null;
}

export const unauthorized = () => Response.json({ error: "Silakan masuk dulu." }, { status: 401 });
