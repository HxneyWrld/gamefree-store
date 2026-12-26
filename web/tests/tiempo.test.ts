import assert from "node:assert/strict";
import { test } from "node:test";
import { fechaColombia } from "../lib/tiempo.ts";

test("la fecha límite sale en hora de Colombia", () => {
  assert.equal(fechaColombia("2026-12-26T23:59:00Z"), "26 de diciembre, 18:59");
});

test("de madrugada en UTC todavía es el día anterior en Colombia", () => {
  assert.equal(fechaColombia("2027-01-01T03:00:00Z"), "31 de diciembre, 22:00");
});
