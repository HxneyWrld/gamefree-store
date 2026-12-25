import { Suspense } from "react";
import Cartelera from "@/components/Cartelera";
import Esqueleto from "@/components/Esqueleto";
import { obtenerJuegos } from "@/lib/juegos";

export default async function Inicio() {
  const juegos = await obtenerJuegos();

  // Suspense: Cartelera lee la dirección del navegador; mientras tanto, siluetas
  return (
    <Suspense fallback={<Esqueleto />}>
      <Cartelera juegos={juegos} />
    </Suspense>
  );
}
