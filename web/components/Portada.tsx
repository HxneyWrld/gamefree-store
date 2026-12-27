"use client";

import Image from "next/image";
import { useState } from "react";
import type { Juego } from "@/lib/juegos";

// principal = la del destacado, que se carga de inmediato; las demás, al acercarse
export default function Portada({ juego, principal = false }: { juego: Juego; principal?: boolean }) {
  const [fallo, setFallo] = useState(false);

  // Si la imagen no existe, se muestra un recuadro con el nombre
  if (fallo || !juego.portada) {
    return (
      <div className="portada sin-portada" aria-hidden="true">
        {juego.nombre}
      </div>
    );
  }

  return (
    <Image
      className="portada"
      src={juego.portada}
      alt={principal ? `Portada de ${juego.nombre}` : ""}
      width={460}
      height={215}
      sizes={principal ? "(min-width: 800px) 460px, 100vw" : "(min-width: 800px) 260px, 50vw"}
      loading={principal ? "eager" : "lazy"}
      fetchPriority={principal ? "high" : "auto"}
      onError={() => setFallo(true)}
    />
  );
}
