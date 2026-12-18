import OpenAI from "openai";
import type { ChatCompletion, ChatCompletionChunk, ChatCompletionCreateParams } from "openai/resources/chat/completions";
import type { Stream } from "openai/streaming";
import { DEFAULT_MODEL, FALLBACK_MODEL, MODELS, pickModel, type ModelId } from "./models";

/**
 * Dua penyedia, keduanya lewat SDK `openai`:
 * - SAP AI Core (GPT-5.4): endpoint gaya Azure OpenAI, token OAuth client-credentials.
 *   Env: AICORE_AUTH_URL, AICORE_BASE_URL, AICORE_CLIENT_ID, AICORE_CLIENT_SECRET,
 *   AICORE_RESOURCE_GROUP (default "default"), AICORE_CHAT_DEPLOYMENT, AICORE_API_VERSION.
 * - Gemini: endpoint yang kompatibel dengan OpenAI. Env: GEMINI_API_KEY.
 * Kalau SAP tidak diisi atau gagal, panggilan pindah ke Gemini; kalau keduanya tidak ada, agen memakai mesin aturan.
 */
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
const SAP_DEPLOYMENT = "d1a82575de60e02a"; // gpt-5.4
const SAP_API_VERSION = "2024-12-01-preview";

type Provider = "sap" | "gemini";
const providerOf = (model: ModelId): Provider | null => (MODELS.find((m) => m.id === model)?.provider as Provider | undefined) ?? null;

export const sapConfigured = () =>
  ["AICORE_AUTH_URL", "AICORE_BASE_URL", "AICORE_CLIENT_ID", "AICORE_CLIENT_SECRET"].every((k) => !!process.env[k]);
const geminiConfigured = () => !!process.env.GEMINI_API_KEY;
const configured = (p: Provider | null) => (p === "sap" ? sapConfigured() : p === "gemini" ? geminiConfigured() : false);

export function aiEnabled(model?: ModelId) {
  if (process.env.AGENT_DISABLED === "1" || model === "rules") return false;
  return configured(providerOf(model ?? DEFAULT_MODEL)) || geminiConfigured();
}

export function resolveModel(requested?: unknown): ModelId {
  const m = pickModel(requested ?? process.env.AGENT_MODEL ?? DEFAULT_MODEL);
  if (m === "rules") return m;
  // Model yang penyedianya belum diisi diganti ke Gemini.
  return configured(providerOf(m)) ? m : FALLBACK_MODEL;
}

let gemini: OpenAI | null = null;
function geminiClient() {
  if (!gemini) gemini = new OpenAI({ apiKey: process.env.GEMINI_API_KEY, baseURL: GEMINI_BASE_URL });
  return gemini;
}

let sap: { client: OpenAI; exp: number } | null = null;
async function sapClient() {
  if (sap && Date.now() < sap.exp - 60_000) return sap.client;
  const env = process.env;
  const basic = Buffer.from(`${env.AICORE_CLIENT_ID}:${env.AICORE_CLIENT_SECRET}`).toString("base64");
  const res = await fetch(`${env.AICORE_AUTH_URL!.replace(/\/$/, "")}/oauth/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw Object.assign(new Error(`token SAP AI Core gagal`), { status: res.status });
  const tok = (await res.json()) as { access_token: string; expires_in?: number };
  const client = new OpenAI({
    apiKey: tok.access_token,
    baseURL: `${env.AICORE_BASE_URL!.replace(/\/$/, "")}/v2/inference/deployments/${env.AICORE_CHAT_DEPLOYMENT || SAP_DEPLOYMENT}`,
    defaultHeaders: { "AI-Resource-Group": env.AICORE_RESOURCE_GROUP || "default" },
    defaultQuery: { "api-version": env.AICORE_API_VERSION || SAP_API_VERSION },
    maxRetries: 1,
  });
  sap = { client, exp: Date.now() + (tok.expires_in ?? 3600) * 1000 };
  return client;
}

/** GPT-5 tidak menerima temperature selain bawaan dan memakai max_completion_tokens. */
function forSap<B extends ChatCompletionCreateParams>(body: B): B {
  const { temperature: _t, max_tokens, ...rest } = body;
  void _t;
  // Ekstraksi JSON cukup "minimal" (±2 dtk); jawaban percakapan pakai "low" supaya lebih nyambung.
  const reasoning_effort = body.response_format ? "minimal" : "low";
  return { ...rest, ...(max_tokens ? { max_completion_tokens: Math.max(max_tokens, 2000) } : {}), reasoning_effort } as B;
}

type Out<B> = B extends { stream: true } ? Stream<ChatCompletionChunk> : ChatCompletion;

/** Satu pintu untuk semua panggilan model. SAP gagal → coba sekali lagi lewat Gemini. */
export async function chat<B extends ChatCompletionCreateParams>(body: B, opts?: { signal?: AbortSignal }): Promise<Out<B>> {
  const model = body.model as ModelId;
  if (providerOf(model) === "sap" && sapConfigured()) {
    try {
      return (await (await sapClient()).chat.completions.create(forSap(body), opts)) as Out<B>;
    } catch (e) {
      if (!geminiConfigured() || opts?.signal?.aborted) throw e;
      const err = e as { status?: number; message?: string };
      console.warn(`[ai] SAP gagal${err.status ? ` (${err.status})` : ""}, pindah ke Gemini: ${String(err.message ?? e).slice(0, 160)}`);
      if (err.status === 401) sap = null;
    }
    return (await geminiClient().chat.completions.create({ ...body, model: FALLBACK_MODEL }, opts)) as Out<B>;
  }
  return (await geminiClient().chat.completions.create(body, opts)) as Out<B>;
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
    const res = await chat(
      {
        model,
        temperature: 0,
        stream: false,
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
