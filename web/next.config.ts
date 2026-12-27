import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cabeceras de seguridad para todas las rutas
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" }, // no adivinar el tipo de un archivo
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // fuera solo va el dominio
          { key: "X-Frame-Options", value: "DENY" }, // nadie puede meter la web en un marco
        ],
      },
    ];
  },
  images: {
    // Portadas que entrega GamerPower
    remotePatterns: [new URL("https://www.gamerpower.com/offers/**")],
  },
};

export default nextConfig;
