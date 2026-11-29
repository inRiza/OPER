import { BANNED } from "@oper/be/domain";
import { resolveModel } from "@oper/agent/llm";
import { smartNeed } from "@oper/agent/structured";

export async function POST(req: Request) {
  const { text, model } = (await req.json().catch(() => ({}))) as { text?: string; model?: string };
  if (!text || typeof text !== "string" || text.length > 600) return Response.json({ error: "Teks tidak valid" }, { status: 400 });
  if (BANNED.test(text)) return Response.json({ error: "Kebutuhan ini termasuk jasa yang tidak diizinkan di Oper." }, { status: 422 });
  return Response.json(await smartNeed(text, resolveModel(model)));
}
