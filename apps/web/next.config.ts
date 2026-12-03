import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: resolve(fileURLToPath(new URL("../..", import.meta.url))),
  },
};

export default nextConfig;
