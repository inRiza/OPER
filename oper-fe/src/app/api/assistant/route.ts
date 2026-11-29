import { answerStream, type Source } from "@oper/agent/assistant";
import { aiEnabled, resolveModel } from "@oper/agent/llm";
import { guard } from "@oper/agent/rules";

const SEP = "\u001e";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { question?: string; history?: { role: "user" | "assistant"; content: string }[]; sources?: Source[]; model?: string } | null;
  const question = body?.question?.slice(0, 500);
  if (!question) return Response.json({ error: "Pertanyaan kosong" }, { status: 400 });
  const sources = (body?.sources ?? []).slice(0, 10);
  const history = (body?.history ?? []).filter((h) => h && (h.role === "user" || h.role === "assistant")).map((h) => ({ role: h.role, content: String(h.content).slice(0, 1500) }));
  const model = resolveModel(body?.model);
  const mode = aiEnabled(model) ? "ai" : "rules";
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      let full = "";
      try {
        for await (const t of answerStream(question, history, sources, model)) {
          full += t;
          ctrl.enqueue(enc.encode(t));
        }
      } catch {
        if (!full) {
          const { ruleAnswer } = await import("@oper/agent/rules");
          full = ruleAnswer(question, sources);
          ctrl.enqueue(enc.encode(full));
        }
      }
      const fin = guard(full, sources);
      ctrl.enqueue(enc.encode(SEP + JSON.stringify({ ...fin, mode: full && mode === "ai" ? "ai" : "rules" })));
      ctrl.close();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
