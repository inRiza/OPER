import OpenAI from "openai";
import { DEFAULT_MODEL, pickModel, type ModelId } from "./models";

// Gemini dipanggil lewat endpoint yang kompatibel dengan OpenAI, jadi SDK `openai` tetap dipakai.
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

/**
 * Mesin aturan (tanpa AI) hanya boleh dipakai bila AGENT_FALLBACK=true di env.
 * Tanpa itu, semua permintaan agen memakai Gemini dan kegagalannya dilaporkan apa adanya.
 */
export const fallbackEnabled = () => /^(1|true|yes)$/i.test(process.env.AGENT_FALLBACK ?? "");

/** Gemini gagal dan fallback mati: dibalas 503 dengan alasan yang jelas, bukan jawaban aturan. */
export class AiUnavailable extends Error {}

/** true = pakai Gemini. false hanya bila fallback aktif dan (model "rules", kunci kosong, atau AGENT_DISABLED=1). */
export function aiEnabled(model?: ModelId) {
  if (!fallbackEnabled()) return true;
  return !!process.env.GEMINI_API_KEY && process.env.AGENT_DISABLED !== "1" && model !== "rules";
}

/** Model "rules" hanya berlaku saat fallback aktif; selain itu pakai model Gemini default. */
const geminiModel = (m: ModelId): ModelId => (m === "rules" ? pickModel(process.env.GEMINI_MODEL ?? DEFAULT_MODEL) : m);

/** Pesan singkat dari error Gemini untuk log dan pengguna. */
export function aiReason(e: unknown) {
  const err = e as { status?: number; message?: string; name?: string };
  if (!process.env.GEMINI_API_KEY) return "GEMINI_API_KEY belum diisi";
  if (err.name === "AbortError" || /aborted|timed? ?out/i.test(String(err.message))) return "Gemini terlalu lama menjawab";
  if (err.status === 503) return "Gemini sedang sibuk (503)";
  if (err.status === 429) return "kuota Gemini habis (429)";
  if (err.status === 401 || err.status === 403) return "kunci Gemini ditolak";
  return `Gemini gagal${err.status ? ` (${err.status})` : ""}`;
}

export function resolveModel(requested?: unknown): ModelId {
  const m = pickModel(requested ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL);
  return fallbackEnabled() ? m : geminiModel(m);
}

let client: OpenAI | null = null;
export function ai() {
  if (!client) client = new OpenAI({ apiKey: process.env.GEMINI_API_KEY ?? "", baseURL: GEMINI_BASE_URL, maxRetries: 0 });
  return client;
}

/** Model Gemini cadangan saat model utama sibuk/timeout (tetap AI, bukan mesin aturan). Bisa diatur lewat env. */
const backups = () => (process.env.GEMINI_BACKUP_MODELS ?? "gemini-3.1-flash-lite").split(",").map((x) => x.trim()).filter(Boolean);
export const modelChain = (m: ModelId) => {
  const first = geminiModel(m);
  return [first, ...backups().filter((x) => x !== first)];
};

/** Tanpa mode berpikir supaya cepat. gemini-3.8-flash tidak menerima "none", jadi dipakai "low". */
export const effortFor = (m: string) => ({ reasoning_effort: (/3\.8-flash$/.test(m) ? "low" : "none") as never });

/** Gagal sementara (sibuk, kuota, timeout): layak dicoba di model berikutnya. */
const transient = (e: unknown) => {
  const err = e as { status?: number; name?: string; message?: string };
  return err.status === 503 || err.status === 429 || err.status === 500 || err.status === 400 || err.name === "AbortError" || /aborted|timed? ?out/i.test(String(err.message));
};

/** Jalankan panggilan Gemini; bila model utama gagal sementara, coba model cadangan. Batas waktu per percobaan. */
export async function withModels<T>(model: ModelId, timeoutMs: number, run: (m: string, signal: AbortSignal) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const m of modelChain(model)) {
    try {
      return await run(m, AbortSignal.timeout(timeoutMs));
    } catch (e) {
      last = e;
      const err = e as { status?: number; message?: string };
      console.warn(`[ai] ${m} gagal${err.status ? ` (${err.status})` : ""}: ${String(err.message ?? e).slice(0, 120)}`);
      if (!transient(e)) break;
    }
  }
  throw last;
}

/** Ambil objek JSON dari jawaban model; buang pagar ```json kalau ada. */
function parseJson<T>(txt: string): T | null {
  const s = txt.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(s) as T;
  } catch {
    const a = s.indexOf("{");
    const b = s.lastIndexOf("}");
    return a >= 0 && b > a ? (JSON.parse(s.slice(a, b + 1)) as T) : null;
  }
}

export async function jsonCall<T>(system: string, user: string, timeoutMs: number, model: ModelId): Promise<T | null> {
  if (!aiEnabled(model)) return null;
  try {
    const res = await withModels(model, timeoutMs, (m, signal) =>
      ai().chat.completions.create(
        {
          model: m,
          temperature: 0,
          ...effortFor(m),
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
        },
        { signal },
      ),
    );
    const txt = res.choices[0]?.message?.content;
    return txt ? parseJson<T>(txt) : null;
  } catch (e) {
    // Gagal (kuota habis, kunci salah, timeout). Jatuh ke mesin aturan hanya bila AGENT_FALLBACK=true.
    if (fallbackEnabled()) return null;
    throw new AiUnavailable(aiReason(e));
  }
}
