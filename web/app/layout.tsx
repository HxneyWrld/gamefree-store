import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import Encabezado from "@/components/Encabezado";
import PieDePagina from "@/components/PieDePagina";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"] });

export const metadata: Metadata = {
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
        <main id="contenido" className="ancho" tabIndex={-1}>
          <h1 className="solo-lector">Juegos de pago gratis por tiempo limitado</h1>
          {children}
        </main>
        <PieDePagina />
      </body>
    </html>
  );
}
