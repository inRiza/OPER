import { randomUUID } from "node:crypto";
import { AREAS, CATEGORIES, areaOf, inBounds, isLatLng, type AreaCode, type CategoryCode, type LatLng } from "../domain";
import { checkScope } from "../agent/scope";
import { hasContact } from "../kb";
import { InputError } from "./catalog";
import type { Query } from "./db";

const isArea = (v: unknown): v is AreaCode => AREAS.some((a) => a.code === v);
const isCategory = (v: unknown): v is CategoryCode => CATEGORIES.some((c) => c.code === v);

/** Profil kebutuhan peminta. Dipakai Agen Cari (lokasi, urutan, prompt) dan Beranda (kategori duluan). */
export type NeedsInput = { area: AreaCode; interests: CategoryCode[]; pickupPref: boolean | null; loc: LatLng | null; note: string | null };

export const NOTE_MAX = 200;

/** Deskripsi kebutuhan bebas: dipendekkan, tanpa kontak, dan tidak boleh berisi jasa terlarang atau perintah ke agen. */
function parseNote(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const note = v.replace(/\s+/g, " ").trim().slice(0, NOTE_MAX);
  if (!note) return null;
  if (hasContact(note)) throw new InputError("note", "Tulis kebutuhanmu tanpa nomor HP, email, atau akun medsos.");
  const scope = checkScope(note);
  if (!scope.ok && scope.kind !== "offtopic") throw new InputError("note", scope.kind === "banned" ? "Jasa itu tidak bisa dicari di Oper." : "Tulis kebutuhanmu saja, tanpa perintah untuk agen.");
  return note;
}

const round = (p: LatLng, d: number) => ({ lat: Number(p.lat.toFixed(d)), lng: Number(p.lng.toFixed(d)) });

/** Titik dari peta: harus angka dan di dalam Bandung Raya–Jatinangor. `undefined` = tidak dikirim. */
export function parseLoc(v: unknown, field: string): LatLng | null | undefined {
  if (v === undefined) return undefined;
  if (v === null) return null;
  if (!isLatLng(v) || !inBounds(v)) throw new InputError(field, "Lokasi di peta harus di sekitar Bandung atau Jatinangor.");
  return v;
}

export function parseNeeds(b: Record<string, unknown>): NeedsInput {
  // Titik di peta menentukan area (area terdekat); tanpa titik, area dipilih manual.
  const loc = parseLoc(b.loc, "area");
  const area = loc ? areaOf(loc).area : b.area;
  if (!isArea(area)) throw new InputError("area", "Tandai lokasimu di peta.");
  const interests = [...new Set((Array.isArray(b.interests) ? b.interests : []).filter(isCategory))].slice(0, 5);
  const pickupPref = b.pickupPref === true ? true : b.pickupPref === false ? false : null;
  return { area, interests, pickupPref, loc: loc ? round(loc, 5) : null, note: parseNote(b.note) };
}

/** Profil penyedia: data yang dibaca agen saat menyebut dan mencocokkan jasamu. Tanpa nomor WA. */
export type ProviderInput = { name: string; baseArea: AreaCode; areas: AreaCode[]; replyMin: number | null; loc: LatLng | null | undefined };

export function parseProvider(b: Record<string, unknown>): ProviderInput {
  const name = String(b.name ?? "").trim().slice(0, 60);
  if (name.length < 2) throw new InputError("name", "Tulis nama tampil minimal 2 huruf.");
  if (hasContact(name)) throw new InputError("name", "Nama tampil tidak boleh memuat nomor, email, atau tautan.");
  const loc = parseLoc(b.loc, "baseArea");
  const baseArea = loc ? areaOf(loc).area : b.baseArea;
  if (!isArea(baseArea)) throw new InputError("baseArea", "Tandai lokasi usahamu di peta.");
  const areas = [...new Set([baseArea, ...(Array.isArray(b.areas) ? b.areas : []).filter(isArea)])];
  if (!b.consent) throw new InputError("consent", "Setujui dulu bahwa profil dan layananmu tampil publik di Oper.");
  const replyMin = typeof b.replyMin === "number" && b.replyMin > 0 && b.replyMin <= 1440 ? Math.round(b.replyMin) : null;
  // Titik usaha tampil publik, jadi dibulatkan 3 desimal (±100 m).
  return { name, baseArea, areas, replyMin, loc: loc ? round(loc, 3) : loc };
}

/** Buat atau perbarui profil penyedia milik akun, dan jadikan perannya penyedia. Mengembalikan id penyedia. */
export async function saveProvider(q: Query, userId: string, existingId: string | null, p: ProviderInput) {
  const id = existingId ?? `p-${randomUUID().slice(0, 12)}`;
  if (existingId) {
    await q(`UPDATE providers SET name=$2, base_area=$3, areas=$4::jsonb, reply_min=$5, consent_at=COALESCE(consent_at, now()) WHERE id=$1`, [id, p.name, p.baseArea, JSON.stringify(p.areas), p.replyMin]);
    // Titik hanya diganti bila dikirim (undefined = biarkan yang lama).
    if (p.loc !== undefined) await q(`UPDATE providers SET lat=$2, lng=$3 WHERE id=$1`, [id, p.loc?.lat ?? null, p.loc?.lng ?? null]);
  } else
    await q(`INSERT INTO providers (id, user_id, name, base_area, areas, reply_min, lat, lng, consent_at) VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8, now())`, [id, userId, p.name, p.baseArea, JSON.stringify(p.areas), p.replyMin, p.loc?.lat ?? null, p.loc?.lng ?? null]);
  await q(`UPDATE users SET role = 'provider' WHERE id = $1`, [userId]);
  return id;
}

export type UserRow = { id: string; name: string; email: string; role: "requester" | "provider"; area: string; is_demo: boolean; interests: CategoryCode[] | null; pickup_pref: boolean | null; needs_note: string | null; provider_id: string | null; lat: number | null; lng: number | null };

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
  note: u.needs_note,
  loc: u.lat != null && u.lng != null ? { lat: u.lat, lng: u.lng } : null,
});

export const USER_SELECT = `SELECT u.id, u.name, u.email, u.role, u.area, u.is_demo, u.interests, u.pickup_pref, u.needs_note, u.lat, u.lng, u.password_hash, p.id AS provider_id FROM users u LEFT JOIN providers p ON p.user_id = u.id`;
