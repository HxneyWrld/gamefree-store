import type { Metadata } from "next";
import { Suspense, ViewTransition } from "react";
import Ofertas, { OfertasVista } from "@/components/Ofertas";
import { obtenerOfertas } from "@/lib/ofertas";
import { IMAGEN_SITIO } from "@/lib/seo";

export const revalidate = 900;

const title = "Ofertas de juegos · gamefree";
const description = "Juegos bien valorados con 70 % de descuento o más en Steam, GOG y Epic.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ofertas" },
  openGraph: { title, description, url: "/ofertas", siteName: "gamefree", locale: "es_CO", type: "website", images: [IMAGEN_SITIO] },
  twitter: { card: "summary_large_image", title, description, images: [IMAGEN_SITIO] },
};

export default async function PaginaOfertas() {
  const datos = await obtenerOfertas();

  return (
    <ViewTransition enter="pagina" default="none">
      <section>
        <h1 className="titulo-pagina">Ofertas</h1>
        <p className="dato">{description}</p>
        <p className="precio-referencia">Precio de referencia en EE. UU., puede variar en Colombia.</p>
        <Suspense fallback={<OfertasVista {...datos} />}>
          <Ofertas {...datos} />
        </Suspense>
        <p className="aprox">
          Ofertas obtenidas con{" "}
          <a href="https://www.cheapshark.com" target="_blank" rel="noopener">
            CheapShark
          </a>
          . El precio final es el que muestre la tienda.
        </p>
      </section>
    </ViewTransition>
  );
}
