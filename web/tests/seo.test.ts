import assert from "node:assert/strict";
import test from "node:test";
import type { Juego } from "../lib/juegos.ts";
import { aJsonLd, datosSitio, DESCRIPCION_PORTADA, resumenJuego, TITULO_PORTADA } from "../lib/seo.ts";

const juego: Juego = {
  id: 1,
  nombre: "Juego",
  tienda: "Epic",
  antes: 19.99,
  inicio: null,
  fin: "2026-12-28T16:00:00Z",
  finVerificado: true,
  estadoFin: "con_fecha",
  portada: null,
  enlace: "https://www.gamerpower.com/x",
  descripcion: null,
  instrucciones: null,
};
const AHORA = Date.parse("2026-12-26T00:00:00Z");
const resumen = (cambios: Partial<Juego> = {}) => resumenJuego({ ...juego, ...cambios }, AHORA).replace(/\s/g, " ");

test("título y descripción de la portada caben en los buscadores", () => {
  assert.ok(TITULO_PORTADA.length <= 60, `título: ${TITULO_PORTADA.length}`);
  assert.ok(DESCRIPCION_PORTADA.length <= 155, `descripción: ${DESCRIPCION_PORTADA.length}`);
  for (const palabra of [/juegos gratis/i, /Steam/, /Epic/, /GOG/]) {
    assert.match(TITULO_PORTADA, palabra);
    assert.match(DESCRIPCION_PORTADA, palabra);
  }
});

test("resumen con fecha confirmada", () => {
  assert.equal(
    resumen(),
    "Juego está gratis en Epic. Su precio anterior era de US$ 19,99. La oferta termina el 28 de diciembre, 11:00 (hora de Colombia).",
  );
});

test("resumen sin inventar precio ni fecha", () => {
  assert.match(resumen({ finVerificado: false }), /alrededor del 28 de diciembre \(fecha aproximada\)\.$/);
  assert.equal(
    resumen({ antes: null, fin: null, estadoFin: "sin_limite" }),
    "Juego está gratis en Epic. No tiene fecha límite anunciada.",
  );
  assert.equal(
    resumen({ antes: 0, fin: null, estadoFin: "desconocida" }),
    "Juego está gratis en Epic. La fecha de fin está por confirmar.",
  );
});

test("datos del sitio y escape de JSON-LD", () => {
  assert.deepEqual(datosSitio()["@graph"].map((d) => d["@type"]), ["WebSite", "Organization"]);
  assert.ok(!aJsonLd({ a: "</script>" }).includes("<"));
});
