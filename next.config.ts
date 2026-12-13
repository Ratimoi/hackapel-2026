import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Dev: liberar 127.0.0.1 e o IP da rede local (HMR e JS do cliente são bloqueados em outras origens).
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*", "26.*.*.*"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
