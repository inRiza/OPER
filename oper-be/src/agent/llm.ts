import OpenAI from "openai";
import type { ChatCompletion, ChatCompletionChunk, ChatCompletionCreateParams } from "openai/resources/chat/completions";
import type { Stream } from "openai/streaming";
import { DEFAULT_MODEL, FALLBACK_MODEL, MODELS, pickModel, type ModelId } from "./models";

/**
 * Dua penyedia, keduanya lewat SDK `openai`:
 * - SAP AI Core (GPT-5.4): endpoint gaya Azure OpenAI, token OAuth client-credentials.
 *   Env: AICORE_AUTH_URL, AICORE_BASE_URL, AICORE_CLIENT_ID, AICORE_CLIENT_SECRET,
 *   AICORE_RESOURCE_GROUP (default "default"), AICORE_CHAT_DEPLOYMENT, AICORE_API_VERSION.
 * - Gemini: endpoint yang kompatibel dengan OpenAI. Env: GEMINI_API_KEY, GEMINI_MODEL, GEMINI_BACKUP_MODELS.
 * Urutan percobaan: model yang diminta → Gemini → model Gemini cadangan.
 * Mesin aturan (tanpa AI) hanya dipakai bila AGENT_FALLBACK=true.
 */
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai/";
const SAP_DEPLOYMENT = "d1a82575de60e02a"; // gpt-5.4
const SAP_API_VERSION = "2024-12-01-preview";

type Provider = "sap" | "gemini";
const providerOf = (model: string): Provider | null => (MODELS.find((m) => m.id === model)?.provider as Provider | undefined) ?? (model.startsWith("gemini") ? "gemini" : null);

export const sapConfigured = () => ["AICORE_AUTH_URL", "AICORE_BASE_URL", "AICORE_CLIENT_ID", "AICORE_CLIENT_SECRET"].every((k) => !!process.env[k]);
const geminiConfigured = () => !!process.env.GEMINI_API_KEY;
const configured = (p: Provider | null) => (p === "sap" ? sapConfigured() : p === "gemini" ? geminiConfigured() : false);

/** Mesin aturan (tanpa AI) hanya boleh dipakai bila AGENT_FALLBACK=true di env. */
export const fallbackEnabled = () => /^(1|true|yes)$/i.test(process.env.AGENT_FALLBACK ?? "");

/** AI gagal dan fallback mati: dibalas 503 dengan alasan yang jelas, bukan jawaban aturan. */
export class AiUnavailable extends Error {}

/** true = pakai AI. false hanya bila fallback aktif dan (model "rules", tak ada penyedia, atau AGENT_DISABLED=1). */
export function aiEnabled(model?: ModelId) {
  if (!fallbackEnabled()) return true;
  if (process.env.AGENT_DISABLED === "1" || model === "rules") return false;
  return configured(providerOf(model ?? DEFAULT_MODEL)) || geminiConfigured();
}

/** Model Gemini utama (dari env) untuk cadangan. */
const geminiPrimary = () => pickGemini(process.env.GEMINI_MODEL) ?? FALLBACK_MODEL;
const pickGemini = (m?: string) => (m && m.startsWith("gemini") ? m : null);

/** Pesan singkat dari error AI untuk log dan pengguna. */
export function aiReason(e: unknown) {
  const err = e as { status?: number; message?: string; name?: string };
  if (!sapConfigured() && !geminiConfigured()) return "kunci AI belum diisi (AICORE_* atau GEMINI_API_KEY)";
  if (err.name === "AbortError" || /aborted|timed? ?out/i.test(String(err.message))) return "model AI terlalu lama menjawab";
  if (err.status === 503) return "model AI sedang sibuk (503)";
  if (err.status === 429) return "kuota model AI habis (429)";
  if (err.status === 401 || err.status === 403) return "kunci model AI ditolak";
  return `model AI gagal${err.status ? ` (${err.status})` : ""}`;
}

export function resolveModel(requested?: unknown): ModelId {
  const m = pickModel(requested ?? process.env.AGENT_MODEL ?? DEFAULT_MODEL);
  if (m === "rules") return fallbackEnabled() ? m : configured("sap") ? DEFAULT_MODEL : (geminiPrimary() as ModelId);
  // Model yang penyedianya belum diisi diganti ke Gemini.
  return configured(providerOf(m)) ? m : (geminiPrimary() as ModelId);
}

let gemini: OpenAI | null = null;
function geminiClient() {
  if (!gemini) gemini = new OpenAI({ apiKey: process.env.GEMINI_API_KEY ?? "", baseURL: GEMINI_BASE_URL, maxRetries: 0 });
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
    maxRetries: 0,
  });
  sap = { client, exp: Date.now() + (tok.expires_in ?? 3600) * 1000 };
  return client;
}

/** GPT-5 tidak menerima temperature selain bawaan dan memakai max_completion_tokens. */
function forSap<B extends ChatCompletionCreateParams>(body: B): B {
  const { temperature: _t, max_tokens, ...rest } = body;
  void _t;
  // Ekstraksi JSON cukup "minimal"; jawaban percakapan pakai "low" supaya lebih nyambung.
  const reasoning_effort = body.response_format ? "minimal" : "low";
  return { ...rest, ...(max_tokens ? { max_completion_tokens: Math.max(max_tokens, 2000) } : {}), reasoning_effort } as B;
}

type Out<B> = B extends { stream: true } ? Stream<ChatCompletionChunk> : ChatCompletion;

/** Satu pintu untuk semua panggilan model: diarahkan ke SAP atau Gemini sesuai id model. */
export async function chat<B extends ChatCompletionCreateParams>(body: B, opts?: { signal?: AbortSignal }): Promise<Out<B>> {
  if (providerOf(body.model) === "sap") {
    try {
      return (await (await sapClient()).chat.completions.create(forSap(body), opts)) as Out<B>;
    } catch (e) {
      if ((e as { status?: number }).status === 401) sap = null;
      throw e;
    }
  }
  return (await geminiClient().chat.completions.create(body, opts)) as Out<B>;
}

/** Model Gemini cadangan saat model utama sibuk/timeout (tetap AI, bukan mesin aturan). Bisa diatur lewat env. */
const backups = () => (process.env.GEMINI_BACKUP_MODELS ?? "gemini-3.1-flash-lite").split(",").map((x) => x.trim()).filter(Boolean);
export const modelChain = (m: ModelId): string[] => {
  const first = m === "rules" ? resolveModel(DEFAULT_MODEL) : m;
  const chain = [first, ...(geminiConfigured() ? [geminiPrimary(), ...backups()] : [])].filter((x) => configured(providerOf(x)) || x === first);
  return [...new Set(chain)];
};

/** Gemini tanpa mode berpikir supaya cepat (3.8-flash tidak menerima "none"). SAP diatur di forSap. */
export const effortFor = (m: string) => (providerOf(m) === "sap" ? {} : { reasoning_effort: (/3\.8-flash$/.test(m) ? "low" : "none") as never });

/** Gagal sementara (sibuk, kuota, timeout) atau SAP gagal apa pun: layak dicoba di model berikutnya. */
const transient = (m: string, e: unknown) => {
  if (providerOf(m) === "sap") return true;
  const err = e as { status?: number; name?: string; message?: string };
  return err.status === 503 || err.status === 429 || err.status === 500 || err.status === 400 || err.name === "AbortError" || /aborted|timed? ?out/i.test(String(err.message));
};

/** Jalankan panggilan model; bila gagal sementara, coba model berikutnya di rantai. Batas waktu per percobaan. */
export async function withModels<T>(model: ModelId, timeoutMs: number, run: (m: string, signal: AbortSignal) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const m of modelChain(model)) {
    try {
      return await run(m, AbortSignal.timeout(timeoutMs));
    } catch (e) {
      last = e;
      const err = e as { status?: number; message?: string };
      console.warn(`[ai] ${m} gagal${err.status ? ` (${err.status})` : ""}: ${String(err.message ?? e).slice(0, 120)}`);
      if (!transient(m, e)) break;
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
      chat(
        {
          model: m,
          temperature: 0,
          stream: false,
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
