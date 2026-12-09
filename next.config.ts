import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* Garde-fou : force la copie du moteur et du schéma Prisma dans le
     bundle standalone (Hostinger) — évite tout échec de requête lié au
     file tracing. */
  outputFileTracingIncludes: {
    "/**": ["./node_modules/.prisma/**", "./node_modules/@prisma/**"],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
