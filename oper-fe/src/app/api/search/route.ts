import { resolveModel } from "@oper/agent/llm";
import { smartQuery } from "@oper/agent/structured";

export async function POST(req: Request) {
  const { q, model } = (await req.json().catch(() => ({}))) as { q?: string; model?: string };
  if (!q || typeof q !== "string" || q.length > 300) return Response.json({ error: "Kueri tidak valid" }, { status: 400 });
  const out = await smartQuery(q, resolveModel(model));
  return Response.json(out);
}
