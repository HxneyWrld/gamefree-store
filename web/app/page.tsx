import type { Metadata } from "next";
import { Suspense, ViewTransition } from "react";
import Cartelera, { CarteleraVista } from "@/components/Cartelera";
import { obtenerJuegos } from "@/lib/juegos";

// La página se vuelve a generar, como máximo, cada 15 minutos
export const revalidate = 900;

const title = "gamefree · Juegos de pago gratis";
const description = "Juegos de pago gratis por tiempo limitado en Steam, Epic, GOG e itch.io.";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "gamefree", locale: "es_CO", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default async function Inicio() {
  const datos = await obtenerJuegos();

  // Cartelera lee la dirección, y eso solo se puede en el navegador.
  // El respaldo es la misma lista sin filtros: es lo que va en el HTML.
  return (
    // Aparece con suavidad al llegar navegando; la primera carga no se anima
    <ViewTransition enter="pagina" default="none">
      <>
        <h1 className="solo-lector">Juegos de pago gratis por tiempo limitado</h1>
        <Suspense fallback={<CarteleraVista {...datos} />}>
          <Cartelera {...datos} />
        </Suspense>
      </>
    </ViewTransition>
  );
}
