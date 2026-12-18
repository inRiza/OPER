// Semua /api/* dilayani backend Hono di oper-be (oper-be/src/app.ts).
// File ini hanya menyambungkan Next.js ke aplikasi Hono supaya FE dan BE tetap satu container.
import { app } from "@oper/be/app";

export const dynamic = "force-dynamic";

const handle = (req: Request) => app.fetch(req);

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
