export const MODELS = [
  { id: "gpt-4.1-mini", label: "GPT-4.1 mini", note: "Seimbang, default" },
  { id: "gpt-4.1-nano", label: "GPT-4.1 nano", note: "Paling cepat & hemat" },
  { id: "gpt-4o-mini", label: "GPT-4o mini", note: "Alternatif hemat" },
  { id: "gpt-4.1", label: "GPT-4.1", note: "Paling teliti, lebih lambat" },
  { id: "rules", label: "Mesin aturan", note: "Tanpa AI, kamus + regex" },
] as const;

export type ModelId = (typeof MODELS)[number]["id"];
export const DEFAULT_MODEL: ModelId = "gpt-4.1-mini";

export function pickModel(requested: unknown): ModelId {
  return MODELS.some((m) => m.id === requested) ? (requested as ModelId) : DEFAULT_MODEL;
}

export const modelLabel = (id: string) => MODELS.find((m) => m.id === id)?.label ?? id;
