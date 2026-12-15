import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@oper/be", "@oper/agent"],
  // Server mandiri untuk Docker/Cloud Run. Akar pelacakan = akar monorepo,
  // supaya paket workspace (@oper/be, @oper/agent) ikut terbawa.
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname, ".."),
};

export default nextConfig;
