// Convierte las instrucciones en inglés de GamerPower en pasos en español, sin traductor:
// cada línea debe coincidir completa con una plantilla conocida. Si una no coincide,
// no se inventa nada: se muestran las originales.
import type { Tienda } from "./juegos";

export type Sello = "solo-tienda" | "otro-sitio";
export type Pasos = {
  idioma: "es" | "en";
  lineas: string[];
  sello: Sello | null;
};

const NOMBRE: Record<Tienda, string> = { Epic: "Epic Games Store", Steam: "Steam", GOG: "GOG", "Itch.io": "itch.io" };
// Cómo puede llamar GamerPower a la cuenta de cada tienda
const CUENTA: Record<Tienda, string> = { Epic: "(?:epic games store|epic games|epic)", Steam: "steam", GOG: "gog", "Itch.io": "itch\\.io" };

type Plantilla = {
  tiendas?: Tienda[];
  patron: string;
  texto: (tienda: Tienda, capturas: string[]) => string;
  esCuenta?: boolean; // este paso pide la cuenta de la tienda
};

const FECHA = "[a-z]+ \\d{1,2}, \\d{4}";

function plantillas(tienda: Tienda): Plantilla[] {
  const cuenta = CUENTA[tienda];
  return [
    { patron: 'click the (?:"get giveaway" )?button to visit the giveaway page', texto: () => "Pulsa «Ir a la oferta» en esta página." },
    { patron: `(?:sign|log) ?in(?: ?in)?(?: ?to)? your ${cuenta} account(?: to access the game)?`, texto: (t) => `Inicia sesión en tu cuenta de ${NOMBRE[t]}.`, esCuenta: true },
    { patron: "click the button to add the game to your library", texto: () => "Pulsa el botón para añadir el juego a tu biblioteca." },
    { patron: `make sure to claim it before ${FECHA}`, texto: () => "Hazlo antes de que termine la oferta." },
    { tiendas: ["Epic"], patron: "open the special epic games store checkout link", texto: () => "Abre el enlace especial de Epic Games Store." },
    { tiendas: ["Epic"], patron: "then place the free order to add the game to your library", texto: () => "Confirma el pedido gratuito para añadirlo a tu biblioteca." },
    { tiendas: ["Epic"], patron: "open the (.{1,80}) page on the epic games store", texto: (_, [juego]) => `Abre la página de ${juego} en Epic Games Store.` },
    { tiendas: ["Epic"], patron: 'then click "get" and place the free order to add the game to your library', texto: () => "Pulsa «Get» (Obtener) y confirma el pedido gratuito para añadirlo a tu biblioteca." },
    { tiendas: ["Epic"], patron: "open the epic games store app on android or ios, or the epic mobile page", texto: () => "Abre la app de Epic Games Store en Android o iOS, o la página móvil de Epic." },
    { tiendas: ["Epic"], patron: "find (.{1,80}) in the free games section and tap get to add it to your library", texto: (_, [juego]) => `Busca ${juego} en los juegos gratis y toca «Get» (Obtener).` },
    { tiendas: ["GOG"], patron: 'click the "go to giveaway" green button and you will be redirected to the gog home page', texto: () => "Pulsa el botón verde «Go to giveaway»: te lleva a la página principal de GOG." },
    { tiendas: ["GOG"], patron: "scroll down until you find the game banner", texto: () => "Baja hasta encontrar el anuncio del juego." },
    { tiendas: ["GOG"], patron: 'click the "get it free" button and (?:sign|log) ?in(?: ?in)?(?: ?to)? your gog account to unlock the game', texto: () => "Pulsa «Get it Free» e inicia sesión en tu cuenta de GOG.", esCuenta: true },
    { tiendas: ["Itch.io"], patron: 'click the button "download or claim" before the offer expires', texto: () => "Pulsa «Download or claim» antes de que termine la oferta." },
    { tiendas: ["Itch.io"], patron: "then click download / claim to add the game to your library for free", texto: () => "Pulsa «Download or claim» para añadir el juego a tu biblioteca gratis." },
    { tiendas: ["Itch.io"], patron: "open the (.{1,80}) page on itch\\.io", texto: (_, [juego]) => `Abre la página de ${juego} en itch.io.` },
    { tiendas: ["Steam"], patron: "log in to your free alienware account and click the button to unlock your key \\((\\d+) arp required\\)", texto: (_, [puntos]) => `Inicia sesión en tu cuenta gratuita de Alienware y pide tu clave (cuesta ${puntos} puntos ARP).` },
    { tiendas: ["Steam"], patron: "launch the steam client and click the games menu option", texto: () => "Abre el programa de Steam y entra al menú «Juegos»." },
    { tiendas: ["Steam"], patron: 'choose "activate a product on steam" to redeem your steam key', texto: () => "Elige «Activar un producto en Steam» y escribe tu clave." },
  ];
}

// Sitios que piden su propia cuenta. itch.io solo es "otro sitio" si la tienda es otra
const OTRO_SITIO = /\b(alienware|arp|indiegala|stove|meta account|gleam|fanatical|humble|prime gaming|amazon)\b/i;
const ITCH = /\b(itch\.io|itchio)\b/i;

export function armarPasos(instrucciones: string | null, tienda: Tienda): Pasos {
  const originales = (instrucciones ?? "")
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean);

  const conocidas = plantillas(tienda).filter((p) => !p.tiendas || p.tiendas.includes(tienda));
  let pideCuentaDeTienda = false;
  const traducidas = originales.map((linea) => {
    const limpia = linea.replace(/[.!]+$/, "");
    for (const p of conocidas) {
      const coincide = limpia.match(new RegExp(`^${p.patron}$`, "i"));
      if (coincide) {
        if (p.esCuenta) pideCuentaDeTienda = true;
        return p.texto(tienda, coincide.slice(1));
      }
    }
    return null;
  });

  const entendidas = originales.length > 0 && traducidas.every((t) => t !== null);
  // El sello solo se pone si hay certeza
  const sello = originales.some((l) => OTRO_SITIO.test(l) || (tienda !== "Itch.io" && ITCH.test(l)))
    ? "otro-sitio"
    : entendidas && pideCuentaDeTienda
      ? "solo-tienda"
      : null;

  return entendidas
    ? { idioma: "es", lineas: traducidas as string[], sello }
    : { idioma: "en", lineas: originales, sello };
}

export const TEXTO_SELLO: Record<Sello, string> = {
  "solo-tienda": "Solo tu cuenta de la tienda",
  "otro-sitio": "Pide registro en otro sitio",
};
