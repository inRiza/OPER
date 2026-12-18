import path from "node:path";
import type { NextConfig } from "next";

// Backend (Hono, oper-be) biasanya berjalan di dalam Next lewat src/app/api/[[...route]]/route.ts.
// Isi OPER_API_URL (mis. http://localhost:8787) untuk meneruskan /api/* ke server oper-be yang terpisah.
const apiUrl = process.env.OPER_API_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  transpilePackages: ["@oper/be"],
  // Server mandiri untuk Docker/Cloud Run. Akar pelacakan = akar monorepo,
  // supaya paket workspace (@oper/be) ikut terbawa.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, ".."),
  // Driver database dan SDK server dipakai apa adanya di Node (PGlite memuat berkas WASM)
  serverExternalPackages: ["@electric-sql/pglite", "postgres", "@google-cloud/firestore"],
  async rewrites() {
    return apiUrl ? { beforeFiles: [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }], afterFiles: [], fallback: [] } : [];
  },
};

export default nextConfig;
