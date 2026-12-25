"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { cambiarParametro } from "@/lib/url";

export default function Buscador() {
  const texto = useSearchParams().get("q") ?? "";
  const campo = useRef<HTMLInputElement>(null);

  // Si la dirección cambia desde otro lado ("Quitar filtros"), se actualiza el campo
  useEffect(() => {
    // Mientras se escribe no se toca, salvo que la búsqueda se haya borrado
    const input = campo.current;
    if (input && (!texto || document.activeElement !== input)) input.value = texto;
  }, [texto]);

  return (
    <label className="buscar">
      <input
        ref={campo}
        type="search"
        name="q"
        autoComplete="off"
        placeholder="Buscar juego…"
        aria-label="Buscar juego"
        defaultValue={texto}
        onChange={(e) => cambiarParametro("q", e.target.value)}
      />
    </label>
  );
}
