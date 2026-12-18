import { randomUUID } from "node:crypto";
import { AREAS, CATEGORIES, type AreaCode, type CategoryCode } from "../domain";
import { hasContact } from "../kb";
import { InputError } from "./catalog";
import type { Query } from "./db";

const isArea = (v: unknown): v is AreaCode => AREAS.some((a) => a.code === v);
const isCategory = (v: unknown): v is CategoryCode => CATEGORIES.some((c) => c.code === v);

/** Profil kebutuhan peminta. Dipakai Agen Cari (lokasi, urutan, prompt) dan Beranda (kategori duluan). */
export type NeedsInput = { area: AreaCode; interests: CategoryCode[]; pickupPref: boolean | null };

export function parseNeeds(b: Record<string, unknown>): NeedsInput {
  if (!isArea(b.area)) throw new InputError("area", "Pilih area tempat tinggalmu.");
  const interests = [...new Set((Array.isArray(b.interests) ? b.interests : []).filter(isCategory))].slice(0, 5);
  const pickupPref = b.pickupPref === true ? true : b.pickupPref === false ? false : null;
  return { area: b.area, interests, pickupPref };
}

/** Profil penyedia: data yang dibaca agen saat menyebut dan mencocokkan jasamu. Tanpa nomor WA. */
export type ProviderInput = { name: string; baseArea: AreaCode; areas: AreaCode[]; replyMin: number | null };

export function parseProvider(b: Record<string, unknown>): ProviderInput {
  const name = String(b.name ?? "").trim().slice(0, 60);
  if (name.length < 2) throw new InputError("name", "Tulis nama tampil minimal 2 huruf.");
  if (hasContact(name)) throw new InputError("name", "Nama tampil tidak boleh memuat nomor, email, atau tautan.");
  if (!isArea(b.baseArea)) throw new InputError("baseArea", "Pilih area dasar.");
  const areas = [...new Set([b.baseArea, ...(Array.isArray(b.areas) ? b.areas : []).filter(isArea)])];
  if (!b.consent) throw new InputError("consent", "Setujui dulu bahwa profil dan layananmu tampil publik di Oper.");
  const replyMin = typeof b.replyMin === "number" && b.replyMin > 0 && b.replyMin <= 1440 ? Math.round(b.replyMin) : null;
  return { name, baseArea: b.baseArea, areas, replyMin };
}

/** Buat atau perbarui profil penyedia milik akun, dan jadikan perannya penyedia. Mengembalikan id penyedia. */
export async function saveProvider(q: Query, userId: string, existingId: string | null, p: ProviderInput) {
  const id = existingId ?? `p-${randomUUID().slice(0, 12)}`;
  if (existingId)
    await q(`UPDATE providers SET name=$2, base_area=$3, areas=$4::jsonb, reply_min=$5, consent_at=COALESCE(consent_at, now()) WHERE id=$1`, [id, p.name, p.baseArea, JSON.stringify(p.areas), p.replyMin]);
  else
    await q(`INSERT INTO providers (id, user_id, name, base_area, areas, reply_min, consent_at) VALUES ($1,$2,$3,$4,$5::jsonb,$6, now())`, [id, userId, p.name, p.baseArea, JSON.stringify(p.areas), p.replyMin]);
  await q(`UPDATE users SET role = 'provider' WHERE id = $1`, [userId]);
  return id;
}

export type UserRow = { id: string; name: string; email: string; role: "requester" | "provider"; area: string; is_demo: boolean; interests: CategoryCode[] | null; pickup_pref: boolean | null; provider_id: string | null };

/** Bentuk akun yang dikirim ke klien. */
export const toUser = (u: UserRow) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  area: u.area,
  demo: u.is_demo,
  providerId: u.provider_id,
  interests: u.interests ?? [],
  pickupPref: u.pickup_pref,
});

export const USER_SELECT = `SELECT u.id, u.name, u.email, u.role, u.area, u.is_demo, u.interests, u.pickup_pref, u.password_hash, p.id AS provider_id FROM users u LEFT JOIN providers p ON p.user_id = u.id`;
