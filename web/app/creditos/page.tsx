import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Créditos · gamefree",
  description: "De dónde salen los datos, las imágenes y la tipografía de gamefree.",
  alternates: { canonical: "/creditos" },
};

export default function Creditos() {
  return (
    <article className="texto">
      <h1>Créditos</h1>

      <h2>Datos e imágenes de los juegos</h2>
      <p>
        La lista de juegos, sus portadas, descripciones e instrucciones vienen de{" "}
        <a href="https://www.gamerpower.com" target="_blank" rel="noopener">
          GamerPower.com
        </a>
        . Los pasos en español son una traducción hecha por gamefree. En los juegos de itch.io, la fecha
        de fin se confirma con su propia página.
      </p>

      <h2>Ofertas</h2>
      <p>
        Los precios, descuentos, imágenes y enlaces de las ofertas vienen de{" "}
        <a href="https://www.cheapshark.com" target="_blank" rel="noopener">
          CheapShark
        </a>
        . Son precios de referencia en EE. UU.
      </p>

      <h2>Marcas y portadas</h2>
      <p>
        Los nombres de los juegos y sus portadas son de sus desarrolladores y editores. Steam es una marca de Valve;
        Epic Games Store, de Epic Games; GOG, de CD PROJEKT; itch.io, de itch corp, y Telegram, de Telegram. gamefree no está afiliado a
        ninguno de ellos, ni a GamerPower o CheapShark.
      </p>

      <h2>Tipografía</h2>
      <p>
        <a href="https://fonts.google.com/specimen/Manrope" target="_blank" rel="noopener">
          Manrope
        </a>
        , con licencia SIL Open Font License.
      </p>
    </article>
  );
}
