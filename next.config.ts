import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Show the full URL of every fetch() in dev logs (handy for debugging the external API)
  logging: { fetches: { fullUrl: true } },
};

export default nextConfig;
