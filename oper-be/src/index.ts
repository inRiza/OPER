import { serve } from "@hono/node-server";
import { logger } from "hono/logger";
import { Hono } from "hono";
import { app } from "./app";

// Server mandiri untuk backend. Frontend bisa diarahkan ke sini dengan OPER_API_URL (lihat oper-fe/next.config.ts).
const port = Number(process.env.PORT) || 8787;
const server = new Hono().use(logger()).route("/", app);
server.notFound((c) => c.json({ error: "Endpoint tidak ditemukan" }, 404));

serve({ fetch: server.fetch, port }, (info) => {
  console.log(`Oper BE (Hono) jalan di http://localhost:${info.port}/api`);
});
