"use client";

// Next.js muestra esto si page.tsx falla al traer los datos
import Aviso from "@/components/Aviso";

export default function ErrorDeCarga({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="bloque-error">
      <Aviso
        nivel="h1"
        titulo="No pudimos cargar los juegos"
        mensaje="Revisa tu conexión e inténtalo de nuevo."
        boton="Reintentar"
        alPulsar={retry}
      />
    </div>
  );
}
