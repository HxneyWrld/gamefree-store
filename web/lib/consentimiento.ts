"use client";

// La elección sobre la analítica ("si", "no" o "" sin elegir), guardada en este navegador
import { useSyncExternalStore } from "react";

const CLAVE = "gamefree:analitica";
const AVISO = "gamefree:analitica-cambio";

let memoria = ""; // si el navegador bloquea el almacenamiento
let reabierto = false; // el visitante pidió cambiar su elección desde el pie

function suscribir(avisar: () => void) {
  window.addEventListener(AVISO, avisar);
  window.addEventListener("storage", avisar); // cambios hechos en otra pestaña
  return () => {
    window.removeEventListener(AVISO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

function leer(): string {
  try {
    return window.localStorage.getItem(CLAVE) ?? memoria;
  } catch {
    return memoria;
  }
}

export function elegir(valor: "si" | "no") {
  memoria = valor;
  reabierto = false;
  try {
    window.localStorage.setItem(CLAVE, valor);
  } catch {}
  window.dispatchEvent(new Event(AVISO));
}

export function reabrirAviso() {
  reabierto = true;
  window.dispatchEvent(new Event(AVISO));
}

// En el servidor no se sabe la elección (null): así no se dibuja el aviso antes de tiempo
export function useEleccion() {
  return useSyncExternalStore<string | null>(suscribir, leer, () => null);
}

export function useReabierto() {
  return useSyncExternalStore(suscribir, () => reabierto, () => false);
}
