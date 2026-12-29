import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Jangan buat AGENTS.md otomatis saat development.
  agentRules: false,
  // Tombol "N" saat development menutupi menu dan memunculkan error releasePointerCapture.
  devIndicators: false,
};

export default nextConfig;
