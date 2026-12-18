import OpenAI from "openai";
import { DEFAULT_MODEL, pickModel, type ModelId } from "./models";

export function aiEnabled(model?: ModelId) {
  return !!process.env.OPENAI_API_KEY && process.env.AGENT_DISABLED !== "1" && model !== "rules";
}

export function resolveModel(requested?: unknown): ModelId {
  const m = pickModel(requested ?? process.env.OPENAI_MODEL ?? DEFAULT_MODEL);
  return m;
}

let client: OpenAI | null = null;
export function ai() {
  if (!client) client = new OpenAI();
  return client;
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
    return txt ? (JSON.parse(txt) as T) : null;
  } catch (e) {
    // Gagal (kuota habis, kunci salah, timeout): agen jatuh ke mesin aturan. Dicatat supaya tidak diam-diam.
    const err = e as { status?: number; message?: string };
    console.warn(`[ai] ${model} gagal${err.status ? ` (${err.status})` : ""}: ${String(err.message ?? e).slice(0, 160)}`);
    return null;
  }
}
