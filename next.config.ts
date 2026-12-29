import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Jangan buat AGENTS.md otomatis saat development.
  agentRules: false,
};

export default nextConfig;
