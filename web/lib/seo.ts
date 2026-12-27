// Textos y datos estructurados para buscadores y vistas previas
import type { Juego } from "./juegos";
import { CANAL_TELEGRAM, SITIO } from "./sitio.ts";
import { diaEnColombia, fechaColombia } from "./tiempo.ts";

// Los buscadores cortan hacia los 60 y 155 caracteres
export const TITULO_PORTADA = "Juegos gratis en Steam, Epic y GOG · gamefree";
export const DESCRIPCION_PORTADA =
  "Juegos gratis en Steam, Epic y GOG: títulos de pago por tiempo limitado, también de itch.io. Mira cuánto queda y cómo reclamarlos.";

// La imagen general del sitio (app/opengraph-image.tsx). Hay que nombrarla en las páginas
// que definen su propio openGraph, porque Next reemplaza el objeto completo
export const IMAGEN_SITIO = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "gamefree: juegos de pago gratis por tiempo limitado",
};

const precio = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD" });

// Párrafo en español de la ficha, armado solo con datos que ya tenemos
export function resumenJuego(juego: Juego, ahora = Date.now()): string {
  const frases = [`${juego.nombre} está gratis en ${juego.tienda}.`];
  if (juego.antes) frases.push(`Su precio anterior era de ${precio.format(juego.antes)}.`);
  if (juego.fin && juego.finVerificado) {
    frases.push(`La oferta termina el ${fechaColombia(juego.fin, ahora)} (hora de Colombia).`);
  } else if (juego.fin) {
    frases.push(`La oferta termina alrededor del ${diaEnColombia(juego.fin)} (fecha aproximada).`);
  } else if (juego.estadoFin === "sin_limite") {
    frases.push("No tiene fecha límite anunciada.");
  } else {
    frases.push("La fecha de fin está por confirmar.");
  }
  return frases.join(" ");
}

export function datosSitio() {
  const organizacion = `${SITIO}/#organizacion`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITIO}/#web`,
        name: "gamefree",
        url: `${SITIO}/`,
        inLanguage: "es",
        publisher: { "@id": organizacion },
      },
      {
        "@type": "Organization",
        "@id": organizacion,
        name: "gamefree",
        url: `${SITIO}/`,
        logo: `${SITIO}/simbolo.svg`,
        ...(CANAL_TELEGRAM && { sameAs: [CANAL_TELEGRAM] }),
      },
    ],
  };
}

// "<" escapado: un texto de la fuente no puede cerrar la etiqueta <script>
export const aJsonLd = (datos: object) => JSON.stringify(datos).replace(/</g, "\\u003c");
