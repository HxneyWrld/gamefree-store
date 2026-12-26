import assert from "node:assert/strict";
import { test } from "node:test";
import { archivoIcs, crearEvento, cuandoRecordar, enlaceGoogle, fechaCompacta } from "../lib/recordatorio.ts";

const AHORA = Date.parse("2026-12-25T12:00:00Z");
const juego = { id: 7, nombre: "Uno, dos; tres", tienda: "GOG", fin: "2026-12-30T23:59:00Z", finVerificado: true };

test("un día antes del vencimiento", () => {
  assert.equal(cuandoRecordar(juego.fin, AHORA), Date.parse("2026-12-29T23:59:00Z"));
});

test("si queda menos de un día, en diez minutos", () => {
  assert.equal(cuandoRecordar("2026-12-25T20:00:00Z", AHORA), AHORA + 10 * 60_000);
});

test("nunca después de vencer", () => {
  assert.equal(cuandoRecordar("2026-12-25T12:05:00Z", AHORA), Date.parse("2026-12-25T12:05:00Z"));
});

test("sin fecha, vencido o ilegible: no hay recordatorio", () => {
  for (const fin of [null, "2026-12-25T12:00:00Z", "2020-01-01T00:00:00Z", "pronto"]) {
    assert.equal(cuandoRecordar(fin, AHORA), null);
  }
  assert.equal(crearEvento({ ...juego, fin: null }, "https://x", AHORA), null);
});

test("formato de fecha de calendario", () => {
  assert.equal(fechaCompacta(AHORA), "20261225T120000Z");
});

test("enlace de Google Calendar", () => {
  const url = new URL(enlaceGoogle(crearEvento(juego, "https://gamefree.store/juego/7", AHORA)!));
  assert.equal(url.hostname, "calendar.google.com");
  assert.equal(url.searchParams.get("dates"), "20261229T235900Z/20261230T002900Z");
  assert.match(url.searchParams.get("text")!, /Uno, dos; tres/);
});

test("archivo .ics: escapa, dobla líneas largas y usa CRLF", () => {
  const largo = { ...juego, nombre: `Canción ${"ñ".repeat(100)}, fin` };
  const ics = archivoIcs(crearEvento(largo, "https://gamefree.store/juego/7", AHORA)!, AHORA);
  const lineas = ics.split("\r\n");
  assert.ok(lineas.every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(!/[^\r]\n/.test(ics));
  const unido = ics.replace(/\r\n /g, "");
  assert.ok(unido.includes(`SUMMARY:Reclama Canción ${"ñ".repeat(100)}\\, fin gratis (GOG)`));
  assert.match(unido, /DTSTART:20261229T235900Z/);
  assert.match(unido, /BEGIN:VALARM/);
});

test("con fecha aproximada avisa dos días antes y lo dice", () => {
  const e = crearEvento({ ...juego, finVerificado: false }, "https://x", AHORA)!;
  assert.equal(e.inicio, Date.parse("2026-12-28T23:59:00Z"));
  assert.match(e.detalle, /aproximada/);
});
