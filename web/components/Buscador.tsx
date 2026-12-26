"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { cambiarParametro } from "@/lib/url";

export default function Buscador() {
  const texto = useSearchParams().get("q") ?? "";
  const campo = useRef<HTMLInputElement>(null);
  const enPortada = usePathname() === "/";
  const router = useRouter();

  // Si la dirección cambia desde otro lado ("Quitar filtros"), se actualiza el campo
  useEffect(() => {
    // Mientras se escribe no se toca, salvo que la búsqueda se haya borrado
    const input = campo.current;
    if (input && (!texto || document.activeElement !== input)) input.value = texto;
  }, [texto]);

  // En la portada filtra al escribir; en una ficha, al pulsar Enter lleva a la portada
  return (
    <form
      className="buscar"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        const valor = campo.current?.value ?? "";
        if (!enPortada) router.push(`/?q=${encodeURIComponent(valor)}`);
      }}
    >
      <input
        ref={campo}
        type="search"
        name="q"
        autoComplete="off"
        placeholder="Buscar juego…"
        aria-label="Buscar juego"
        defaultValue={texto}
        onChange={(e) => {
          if (enPortada) cambiarParametro("q", e.target.value);
        }}
      />
    </form>
  );
}
