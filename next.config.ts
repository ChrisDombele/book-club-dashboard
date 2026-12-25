import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Keeps the dev-only badge off the theme button in the sidebar.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
