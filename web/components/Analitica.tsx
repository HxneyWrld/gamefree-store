"use client";

// Aviso de cookies, vistas de página y clics que se miden
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { activar, contarVista, desactivar, registrar } from "@/lib/analitica";
import { elegir, useEleccion, useReabierto } from "@/lib/consentimiento";
import { GA_ID } from "@/lib/sitio";

export default function Analitica() {
  const ruta = usePathname();
  const eleccion = useEleccion();
  const reabierto = useReabierto();
  const aviso = useRef<HTMLElement>(null);

  useEffect(() => {
    if (eleccion === "si") activar();
    else if (eleccion !== null) desactivar();
  }, [eleccion]);

  // Espera un momento a que Next.js ponga el título de la página nueva
  useEffect(() => {
    if (eleccion !== "si") return;
    const espera = setTimeout(contarVista, 300);
    return () => clearTimeout(espera);
  }, [ruta, eleccion]);

  // Un solo oyente para todos los enlaces marcados con data-evento
  useEffect(() => {
    function alPulsar(e: MouseEvent) {
      if (e.type === "auxclick" && e.button !== 1) return; // 1 = rueda: abre en otra pestaña
      const enlace = (e.target as Element).closest<HTMLElement>("a[data-evento]");
      if (!enlace) return;
      const { evento, ...datos } = enlace.dataset;
      registrar(evento!, datos);
    }
    document.addEventListener("click", alPulsar);
    document.addEventListener("auxclick", alPulsar);
    return () => {
      document.removeEventListener("click", alPulsar);
      document.removeEventListener("auxclick", alPulsar);
    };
  }, []);

  useEffect(() => {
    if (reabierto) aviso.current?.focus();
  }, [reabierto]);

  // En el servidor (null) se dibuja, para que ocupe su sitio desde el principio
  if (!GA_ID || (eleccion && !reabierto)) return null;

  function responder(valor: "si" | "no") {
    elegir(valor);
    // Si vino desde el pie, vuelve allí
    if (reabierto) document.getElementById("cambiar-privacidad")?.focus();
  }

  return (
    <aside
      className={reabierto ? "cookies ancho reabierto" : "cookies ancho"}
      aria-label="Aviso de cookies"
      ref={aviso}
      tabIndex={-1}
    >
      <div>
        <p>¿Nos dejas contar las visitas con Google Analytics? Usa cookies.</p>
        <button type="button" onClick={() => responder("si")}>
          Aceptar
        </button>
        <button type="button" onClick={() => responder("no")}>
          Rechazar
        </button>
      </div>
    </aside>
  );
}
