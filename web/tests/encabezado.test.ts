import assert from "node:assert/strict";
import test from "node:test";
import { alDesplazar, type Estado } from "../lib/encabezado.ts";

const recorrer = (puntos: number[], retener = false) =>
  puntos.reduce<Estado>((estado, y) => alDesplazar(estado, y, 150, retener), { escondido: false, ancla: 0 });

test("arriba del todo se ve, al bajar se esconde", () => {
  assert.equal(recorrer([50, 150]).escondido, false);
  assert.equal(recorrer([150, 400]).escondido, true);
});

test("vuelve con subir un poco, aunque sea despacio", () => {
  assert.equal(recorrer([150, 400, 398]).escondido, true);
  assert.equal(recorrer([150, 400, 398, 396]).escondido, false);
});

test("un temblor de pocos píxeles no lo esconde, bajar despacio sí", () => {
  assert.equal(recorrer([150, 400, 390, 393]).escondido, false);
  assert.equal(recorrer([150, 400, 390, 393, 396, 399]).escondido, true);
});

test("con foco o búsqueda no se esconde", () => {
  assert.equal(recorrer([150, 400, 900], true).escondido, false);
});
