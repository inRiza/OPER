import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@oper/be", "@oper/agent"],
};

export default nextConfig;
