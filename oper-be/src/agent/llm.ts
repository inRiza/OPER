import OpenAI from "openai";
import { DEFAULT_MODEL, pickModel, type ModelId } from "./models";

// Gemini dipanggil lewat endpoint yang kompatibel dengan OpenAI, jadi SDK `openai` tetap dipakai.
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";

export function aiEnabled(model?: ModelId) {
  return !!process.env.GEMINI_API_KEY && process.env.AGENT_DISABLED !== "1" && model !== "rules";
}

export function resolveModel(requested?: unknown): ModelId {
  const m = pickModel(requested ?? process.env.GEMINI_MODEL ?? DEFAULT_MODEL);
  return m;
}

let client: OpenAI | null = null;
export function ai() {
  if (!client) client = new OpenAI({ apiKey: process.env.GEMINI_API_KEY, baseURL: GEMINI_BASE_URL });
  return client;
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
    const res = await ai().chat.completions.create(
      {
        model,
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      },
      { signal: AbortSignal.timeout(timeoutMs) },
    );
    const txt = res.choices[0]?.message?.content;
    return txt ? parseJson<T>(txt) : null;
  } catch (e) {
    // Gagal (kuota habis, kunci salah, timeout): agen jatuh ke mesin aturan. Dicatat supaya tidak diam-diam.
    const err = e as { status?: number; message?: string };
    console.warn(`[ai] ${model} gagal${err.status ? ` (${err.status})` : ""}: ${String(err.message ?? e).slice(0, 160)}`);
    return null;
  }
}
