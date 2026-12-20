import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@jelantahku/shared"],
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
