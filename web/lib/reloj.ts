"use client";

import { useSyncExternalStore } from "react";

function suscribir(avisar: () => void) {
  const intervalo = setInterval(avisar, 1000);
  return () => clearInterval(intervalo);
}

// La hora actual, actualizada cada segundo.
// En el servidor devuelve 0: la hora solo se conoce en el navegador del visitante.
export function useAhora(): number {
  return useSyncExternalStore(
    suscribir,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => 0,
  );
}
