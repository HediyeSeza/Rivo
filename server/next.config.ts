import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Prisma client is generated into app/generated/prisma; make sure its
  // query engine (a native .node file) ships with every server function.
  outputFileTracingIncludes: {
    "/**/*": ["./app/generated/prisma/*.node"],
  },
  images: { remotePatterns: [{ protocol: "https", hostname: "*.ucarecd.net" }] },
};

export default nextConfig;
