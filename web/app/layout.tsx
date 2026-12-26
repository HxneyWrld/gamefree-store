import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import Analitica from "@/components/Analitica";
import Encabezado from "@/components/Encabezado";
import PieDePagina from "@/components/PieDePagina";
import { SITIO } from "@/lib/sitio";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITIO),
  title: "gamefree · Juegos de pago gratis",
  description: "Juegos de pago gratis por tiempo limitado en Steam, Epic y GOG.",
};

// Color de la barra del navegador en el celular
export const viewport: Viewport = { themeColor: "#101113", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className={manrope.className}>
        <a className="saltar" href="#contenido">
          Saltar al contenido
        </a>
        <Encabezado />
        <Analitica />
        <main id="contenido" className="ancho" tabIndex={-1}>
          {children}
        </main>
        <PieDePagina />
      </body>
    </html>
  );
}
