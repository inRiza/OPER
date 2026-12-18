export const MODELS = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite", note: "Cepat & hemat, default" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash", note: "Lebih teliti, kadang sibuk" },
  { id: "gemini-3.1-pro-preview", label: "Gemini 3.1 Pro", note: "Paling teliti, lebih lambat (preview)" },
  { id: "rules", label: "Mesin aturan", note: "Tanpa AI, kamus + regex" },
] as const;

export type ModelId = (typeof MODELS)[number]["id"];
export const DEFAULT_MODEL: ModelId = "gemini-3.5-flash-lite";

export function pickModel(requested: unknown): ModelId {
  return MODELS.some((m) => m.id === requested) ? (requested as ModelId) : DEFAULT_MODEL;
}

export const modelLabel = (id: string) => MODELS.find((m) => m.id === id)?.label ?? id;
