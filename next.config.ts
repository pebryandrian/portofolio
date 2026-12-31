import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  redirects() {
    return [
      {
        // Domain lama Vercel dialihkan permanen ke domain utama.
        source: "/:path*",
        has: [{ type: "host", value: "pebry-portofolio.vercel.app" }],
        destination: "https://pebryandrian.my.id/:path*",
        permanent: true,
      },
    ];
  },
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
