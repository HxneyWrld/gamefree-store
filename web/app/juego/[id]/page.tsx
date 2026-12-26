import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import AccionesJuego from "@/components/AccionesJuego";
import Plazo from "@/components/Plazo";
import Portada from "@/components/Portada";
import Sello from "@/components/Sello";
import { obtenerJuego, type Juego } from "@/lib/juegos";
import { armarPasos } from "@/lib/pasos";
import { SITIO } from "@/lib/sitio";
import { diaEnColombia, fechaColombia } from "@/lib/tiempo";

export const revalidate = 900;

// Lista vacía: cada ficha se genera la primera vez que alguien la visita
export function generateStaticParams() {
  return [];
}

const precio = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD" });

function plazo(juego: Juego) {
  if (juego.fin && juego.finVerificado) return `Hasta el ${fechaColombia(juego.fin)} (hora de Colombia)`;
  if (juego.fin) return `Termina alrededor del ${diaEnColombia(juego.fin)} (fecha aproximada)`;
  return juego.estadoFin === "desconocida" ? "Fecha por confirmar" : "Sin fecha límite";
}

// Título y vista previa al compartir el enlace
export async function generateMetadata({ params }: PageProps<"/juego/[id]">): Promise<Metadata> {
  const juego = await obtenerJuego((await params).id);
  if (!juego) return { title: "Oferta no disponible · gamefree" };

  const title = `${juego.nombre} gratis en ${juego.tienda}`;
  const antes = juego.antes === null ? "" : ` Antes ${precio.format(juego.antes)}.`;
  const description = `${plazo(juego)}.${antes} Mira cómo reclamarlo.`;
  const images = juego.portada ? [juego.portada] : [];

  return {
    title: `${title} · gamefree`,
    description,
    alternates: { canonical: `/juego/${juego.id}` },
    openGraph: { title, description, images, url: `/juego/${juego.id}`, siteName: "gamefree", locale: "es_CO", type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

// Datos estructurados (schema.org) para los buscadores
function datosEstructurados(juego: Juego) {
  const url = `${SITIO}/juego/${juego.id}`;
  const datos = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: juego.nombre,
    url,
    ...(juego.portada && { image: new URL(juego.portada, SITIO).href }),
    ...(juego.descripcion && { description: juego.descripcion }),
    offers: {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
      url,
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: juego.tienda },
      ...(juego.fin && juego.finVerificado && { priceValidUntil: juego.fin }),
    },
  };
  // "<" escapado: un texto de la fuente no puede cerrar la etiqueta <script>
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}

export default async function Ficha({ params }: PageProps<"/juego/[id]">) {
  const juego = await obtenerJuego((await params).id);
  if (!juego) notFound();
  const pasos = armarPasos(juego.instrucciones, juego.tienda);

  return (
    // Aparece con suavidad al llegar navegando; la primera carga no se anima
    <ViewTransition enter="pagina" default="none">
      <>
        <Link className="volver" href="/">
          ← Todos los juegos gratis
        </Link>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datosEstructurados(juego) }} />
        <article className="ficha">
          <Portada juego={juego} principal />
          <div>
            <h1 translate="no">{juego.nombre}</h1>
            <p className="dato">
              {juego.tienda}
              {juego.antes !== null && ` · Antes ${precio.format(juego.antes)}`}
            </p>
            <p className="dato">{juego.fin && juego.finVerificado ? <Plazo fin={juego.fin} enColombia={plazo(juego)} /> : plazo(juego)}</p>
            <Sello sello={pasos.sello} />
            <AccionesJuego juego={juego} />

            <h2>Cómo reclamarlo</h2>
            {pasos.lineas.length === 0 ? (
              <p>Sigue las indicaciones de la página de la oferta.</p>
            ) : (
              <>
                {pasos.idioma === "en" && <p className="idioma">Instrucciones originales, en inglés.</p>}
                <ol lang={pasos.idioma}>
                  {pasos.lineas.map((linea, i) => (
                    <li key={i}>{linea}</li>
                  ))}
                </ol>
              </>
            )}

            {juego.descripcion && (
              <>
                <h2>De qué trata</h2>
                <p className="idioma">Descripción en inglés.</p>
                <p lang="en">{juego.descripcion}</p>
              </>
            )}
          </div>
        </article>
      </>
    </ViewTransition>
  );
}
