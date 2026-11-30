import { finderRuleAnswer, finderStream, type FinderSource } from "@oper/agent/finder";
import { aiEnabled, resolveModel } from "@oper/agent/llm";
import { guard } from "@oper/agent/rules";

const SEP = "\u001e";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { message?: string; history?: { role: "user" | "assistant"; content: string }[]; sources?: FinderSource[]; place?: string; model?: string } | null;
  const message = body?.message?.slice(0, 500);
  if (!message) return Response.json({ error: "Pesan kosong" }, { status: 400 });
  const sources = (body?.sources ?? []).slice(0, 8);
  const place = String(body?.place ?? "lokasimu").slice(0, 60);
  const history = (body?.history ?? []).filter((h) => h && (h.role === "user" || h.role === "assistant")).map((h) => ({ role: h.role, content: String(h.content).slice(0, 1500) }));
  const model = resolveModel(body?.model);
  const mode = aiEnabled(model) ? "ai" : "rules";
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      let full = "";
      let used = mode;
      try {
        for await (const t of finderStream(message, history, sources, place, model)) {
          full += t;
          ctrl.enqueue(enc.encode(t));
        }
      } catch {
        if (!full) {
          full = finderRuleAnswer(message, sources, place);
          used = "rules";
          ctrl.enqueue(enc.encode(full));
        }
      }
      const fin = guard(full, sources);
      ctrl.enqueue(enc.encode(SEP + JSON.stringify({ ...fin, mode: used })));
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
