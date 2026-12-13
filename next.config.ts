import type { NextConfig } from "next";

// The demo keeps all data in the visitor's browser, so every page renders on the client.
// Cache Components / partial prefetching add nothing here and complicate client-only routes.
const nextConfig: NextConfig = {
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
