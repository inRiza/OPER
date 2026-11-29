import { BANNED, CATEGORIES, type CategoryCode } from "@oper/be/domain";
import { resolveModel } from "@oper/agent/llm";
import { smartDraft } from "@oper/agent/structured";

export async function POST(req: Request) {
  const { text, category, model } = (await req.json().catch(() => ({}))) as { text?: string; category?: string; model?: string };
  if (!text || typeof text !== "string" || text.length > 1500) return Response.json({ error: "Teks tidak valid" }, { status: 400 });
  if (BANNED.test(text)) return Response.json({ error: "Jasa ini termasuk yang tidak diizinkan di Oper (mis. joki, obat keras, jual akun)." }, { status: 422 });
  const cat = CATEGORIES.some((c) => c.code === category) ? (category as CategoryCode) : null;
  return Response.json(await smartDraft(text, cat, resolveModel(model)));
}
