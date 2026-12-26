import { Suspense } from "react";
import Cartelera from "@/components/Cartelera";
import Esqueleto from "@/components/Esqueleto";
import { obtenerJuegos } from "@/lib/juegos";

// La página se vuelve a generar, como máximo, cada 15 minutos
export const revalidate = 900;

export default async function Inicio() {
  const { juegos, actualizado } = await obtenerJuegos();

  // Suspense: Cartelera lee la dirección del navegador; mientras tanto, siluetas
  return (
    <>
      <h1 className="solo-lector">Juegos de pago gratis por tiempo limitado</h1>
      <Suspense fallback={<Esqueleto />}>
        <Cartelera juegos={juegos} actualizado={actualizado} />
      </Suspense>
    </>
  );
}
