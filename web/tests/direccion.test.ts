import assert from "node:assert/strict";
import { test } from "node:test";
import { direccionLimpia } from "../lib/direccion.ts";

test("quita la búsqueda y la tienda", () => {
  assert.equal(direccionLimpia("https://gamefree.store/?q=ana%40correo.com&tienda=Epic#gratis"), "https://gamefree.store/");
});

test("conserva las marcas de campaña", () => {
  assert.equal(
    direccionLimpia("https://gamefree.store/juego/5?utm_source=linkedin&q=x"),
    "https://gamefree.store/juego/5?utm_source=linkedin",
  );
});

test("sin dirección de origen queda vacía", () => {
  assert.equal(direccionLimpia(""), "");
});
