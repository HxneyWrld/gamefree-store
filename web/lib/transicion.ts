"use client";

// Anima los cambios de una lista con la View Transitions API del navegador.
// Devuelve lo que hay que dibujar: ante un cambio, primero lo anterior y, dentro de la
// transición, lo nuevo. Sin soporte o con "reducir movimiento", cambia al instante.
import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

const puedeAnimar = () =>
  typeof document !== "undefined" &&
  "startViewTransition" in document &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// valor: texto que describe qué se ve. listo: false hasta conocer al visitante (no animar la carga)
export function useConTransicion(valor: string, listo: boolean): string {
  const [dibujado, setDibujado] = useState({ valor, listo });
  const animar = dibujado.listo && puedeAnimar();

  // Sin animación se pone al día durante el dibujado (patrón recomendado por React)
  if (!animar && (dibujado.valor !== valor || dibujado.listo !== listo)) setDibujado({ valor, listo });

  useLayoutEffect(() => {
    if (!animar || dibujado.valor === valor) return;
    // flushSync: el navegador necesita ver el cambio hecho al terminar esta función
    const transicion = document.startViewTransition(() => flushSync(() => setDibujado({ valor, listo })));
    transicion.ready.catch(() => {}); // si llega otro cambio, esta animación se salta: no es un error
    // Solo debe repetirse cuando cambia lo que se ve
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  return animar ? dibujado.valor : valor;
}
