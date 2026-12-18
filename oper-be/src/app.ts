import { Hono } from "hono";
import { AiUnavailable, fallbackEnabled } from "./agent/llm";
import { ai } from "./routes/ai";
import { auth } from "./routes/auth";
import { demo, live } from "./routes/live";
import { needs } from "./routes/needs";
import { providers } from "./routes/providers";
import { services } from "./routes/services";

/**
 * Backend Oper (Hono). Satu aplikasi untuk semua endpoint `/api/*`.
 * - Dijalankan sendiri: `npm run dev:be` (src/index.ts, @hono/node-server)
 * - Atau dipasang di Next.js lewat oper-fe/src/app/api/[[...route]]/route.ts (satu container di Cloud Run)
 */
export const app = new Hono()
  .basePath("/api")
  .get("/health", (c) => c.json({ ok: true, fallback: fallbackEnabled() }))
  .route("/auth", auth)
  .route("/providers", providers)
  .route("/services", services)
  .route("/live", live)
  .route("/needs", needs)
  .route("/demo", demo)
  .route("/", ai);

app.notFound((c) => c.json({ error: "Endpoint tidak ditemukan" }, 404));
app.onError((err, c) => {
  if (err instanceof AiUnavailable) return c.json({ error: `Agen AI belum bisa dipakai: ${err.message}. Coba lagi sebentar.`, ai: true }, 503);
  console.error(`${c.req.method} ${c.req.path}`, err);
  return c.json({ error: "Terjadi kesalahan di server. Coba lagi." }, 500);
});

export type AppType = typeof app;
