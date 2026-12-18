export const MODELS = [
  { id: "gpt-5.4", label: "GPT-5.4", note: "Paling pintar, default (SAP AI Core)", provider: "sap" },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", note: "Cepat & hemat", provider: "gemini" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", note: "Lebih teliti, kadang sibuk", provider: "gemini" },
  { id: "rules", label: "Mesin aturan", note: "Tanpa AI, kamus + regex", provider: null },
] as const;

export type ModelId = (typeof MODELS)[number]["id"];
export const DEFAULT_MODEL: ModelId = "gpt-5.4";
/** Dipakai kalau penyedia model yang diminta belum diisi atau sedang gagal. */
export const FALLBACK_MODEL: ModelId = "gemini-3.5-flash-lite";

export function pickModel(requested: unknown): ModelId {
  return MODELS.some((m) => m.id === requested) ? (requested as ModelId) : DEFAULT_MODEL;
}

export const modelLabel = (id: string) => MODELS.find((m) => m.id === id)?.label ?? id;
