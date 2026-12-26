// Instrucciones copiadas del formato real de GamerPower, con nombres inventados
import assert from "node:assert/strict";
import { test } from "node:test";
import { armarPasos } from "../lib/pasos.ts";

const EPIC = "1. Click the button to visit the giveaway page.\r\n2. Login into your Epic Games Store account.\r\n3. Click the button to add the game to your library";

test("instrucciones conocidas salen en español, con sello de solo la tienda", () => {
  const r = armarPasos(EPIC, "Epic");
  assert.equal(r.idioma, "es");
  assert.equal(r.lineas.length, 3);
  assert.equal(r.lineas[1], "Inicia sesión en tu cuenta de Epic Games Store.");
  assert.equal(r.sello, "solo-tienda");
});

test("GOG con comillas y fecha límite", () => {
  const r = armarPasos('1. Click the button to visit the giveaway page\n2. Click the "Go to giveaway" green button and you will be redirected to the GOG home page.\n3. Scroll down until you find the game banner.\n4. Click the "Get it Free" button and login into your GOG account to unlock the game.\n5. Make sure to claim it before December 28, 2026!', "GOG");
  assert.equal(r.idioma, "es");
  assert.equal(r.sello, "solo-tienda");
});

test("toma el nombre del juego de la instrucción", () => {
  const r = armarPasos("1. Open the Juego Inventado page on the Epic Games Store\n2. Sign in to your Epic account.", "Epic");
  assert.equal(r.lineas[0], "Abre la página de Juego Inventado en Epic Games Store.");
});

test("una clave por Alienware pide registro en otro sitio", () => {
  const r = armarPasos('1. Log in to your free Alienware account and click the button to unlock your key (10 ARP required).\n2. Launch the Steam client and click the Games menu option.\n3. Choose "activate a Product on Steam" to redeem your Steam key.', "Steam");
  assert.equal(r.idioma, "es");
  assert.match(r.lineas[0], /10 puntos ARP/);
  assert.equal(r.sello, "otro-sitio");
});

test("si una línea no se entiende, se muestran las originales y no hay sello", () => {
  const r = armarPasos(`${EPIC}\n4. Complete the secret quest.`, "Epic");
  assert.equal(r.idioma, "en");
  assert.equal(r.lineas[3], "Complete the secret quest.");
  assert.equal(r.sello, null);
});

test("un sitio ajeno conocido pone el sello aunque no se entienda todo", () => {
  assert.equal(armarPasos("1. Login into your IndieGala account.\n2. Do something.", "Steam").sello, "otro-sitio");
});

test("la cuenta de otra tienda no cuenta como la propia", () => {
  assert.equal(armarPasos("1. Sign in to your Epic account.", "GOG").idioma, "en");
});

test("sin ningún inicio de sesión no hay certeza: sin sello", () => {
  assert.equal(armarPasos("1. Click the button to add the game to your library", "Epic").sello, null);
});

test("sin instrucciones", () => {
  for (const vacio of [null, "", "  \n "]) {
    assert.deepEqual(armarPasos(vacio, "Epic"), { idioma: "en", lineas: [], sello: null });
  }
});

test("itch.io: pasos en español y su cuenta es la de la tienda", () => {
  const r = armarPasos('1. Click the button "Download or Claim" before the offer expires.\n2. Login into your itch.io account to access the game.\n3. Then click Download / Claim to add the game to your library for free.\n4. Open the Juego Inventado page on itch.io.', "Itch.io");
  assert.equal(r.idioma, "es");
  assert.equal(r.lineas[1], "Inicia sesión en tu cuenta de itch.io.");
  assert.equal(r.sello, "solo-tienda");
});

test("pedir cuenta de itch.io desde otra tienda sí es otro sitio", () => {
  assert.equal(armarPasos("1. Sign in to your itch.io account.", "Steam").sello, "otro-sitio");
});
