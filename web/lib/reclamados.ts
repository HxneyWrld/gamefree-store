"use client";

// "Ya lo reclamé": se guarda solo en este navegador (localStorage), sin cuentas
import { useSyncExternalStore } from "react";

const CLAVE = "gamefree:reclamados";
const CLAVE_OCULTAR = "gamefree:ocultar-reclamados";
const AVISO = "gamefree:cambio";

function suscribir(avisar: () => void) {
  window.addEventListener(AVISO, avisar);
  window.addEventListener("storage", avisar); // cambios hechos en otra pestaña
  return () => {
    window.removeEventListener(AVISO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

// Si el navegador bloquea el almacenamiento, se guarda solo mientras dure la página
const memoria = new Map<string, string>();
function leer(clave: string): string {
  try {
    return window.localStorage.getItem(clave) ?? memoria.get(clave) ?? "";
  } catch {
    return memoria.get(clave) ?? "";
  }
}
function escribir(clave: string, valor: string) {
  memoria.set(clave, valor);
  try {
    window.localStorage.setItem(clave, valor);
  } catch {}
  window.dispatchEvent(new Event(AVISO));
}

function lista(texto: string): number[] {
  try {
    const datos: unknown = JSON.parse(texto);
    return Array.isArray(datos) ? datos.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}

export function useReclamados() {
  const texto = useSyncExternalStore(suscribir, () => leer(CLAVE), () => "");
  const ocultar = useSyncExternalStore(suscribir, () => leer(CLAVE_OCULTAR), () => "") === "si";
  const ids = new Set(lista(texto));

  return {
    ids,
    ocultar,
    alternar(id: number) {
      const nuevos = new Set(lista(leer(CLAVE)));
      if (!nuevos.delete(id)) nuevos.add(id);
      escribir(CLAVE, JSON.stringify([...nuevos]));
    },
    cambiarOcultar(valor: boolean) {
      escribir(CLAVE_OCULTAR, valor ? "si" : "");
    },
  };
}
