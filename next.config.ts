import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: false,
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "*.app.github.dev",
        "reimagined-space-waddle-97r6xqj55rwghx97r-3000.app.github.dev",
      ],
    },
  },
};

export default nextConfig;