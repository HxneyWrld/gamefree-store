import assert from "node:assert/strict";
import { test } from "node:test";
import { fechaColombia, granosArriba } from "../lib/tiempo.ts";

test("la fecha límite sale en hora de Colombia", () => {
  assert.equal(fechaColombia("2026-12-26T23:59:00Z"), "26 de diciembre, 18:59");
});

test("de madrugada en UTC todavía es el día anterior en Colombia", () => {
  assert.equal(fechaColombia("2027-01-01T03:00:00Z"), "31 de diciembre, 22:00");
});

test("la arena sigue el tiempo que queda: llena desde 14 días y nunca vacía", () => {
  const ahora = Date.parse("2026-12-01T00:00:00Z");
  const en = (horas: number) => granosArriba({ fin: new Date(ahora + horas * 3600_000).toISOString() } as never, ahora);
  assert.equal(en(30 * 24), 9);
  assert.equal(en(7 * 24), 5);
  assert.equal(en(1), 1);
});
