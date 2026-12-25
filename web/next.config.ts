import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Portadas que entrega GamerPower
    remotePatterns: [new URL("https://www.gamerpower.com/offers/**")],
  },
};

export default nextConfig;
