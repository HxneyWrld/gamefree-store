"use client";

import { useSearchParams } from "next/navigation";
import { TIENDAS, type Juego } from "@/lib/juegos";
import { useAhora } from "@/lib/reloj";
import { vigentes } from "@/lib/tiempo";
import { cambiarParametro } from "@/lib/url";
import Aviso from "./Aviso";
import Destacado from "./Destacado";
import Esqueleto from "./Esqueleto";
import Filtros from "./Filtros";
import TarjetaJuego from "./TarjetaJuego";

// Para que la búsqueda ignore mayúsculas y tildes
const normalizar = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();

const UN_DIA = 24 * 3600 * 1000;

type Propiedades = { juegos: Juego[]; actualizado: string | null };

export default function Cartelera({ juegos, actualizado }: Propiedades) {
  const parametros = useSearchParams();
  const ahora = useAhora();
  if (!ahora) return <Esqueleto />;

  const tienda = TIENDAS.find((t) => t === parametros.get("tienda")) ?? "";
  const texto = normalizar(parametros.get("q") ?? "");

  const todos = vigentes(juegos, ahora);
  const destacado = todos.find((j) => j.fin);
  const visibles = todos.filter(
    (j) => (!tienda || j.tienda === tienda) && normalizar(j.nombre).includes(texto),
  );
  // Sin filtro ni búsqueda, el destacado ya está arriba y no se repite
  const enRejilla = !tienda && !texto ? visibles.filter((j) => j !== destacado) : visibles;

  function quitarFiltros() {
    cambiarParametro("tienda", "");
    cambiarParametro("q", "");
  }

  const atrasada = actualizado !== null && ahora - Date.parse(actualizado) > UN_DIA;

  return (
    <>
      {atrasada && (
        <p className="atrasada" role="status">
          La lista lleva más de un día sin actualizarse: puede haber cambios en las tiendas.
        </p>
      )}
      {destacado && <Destacado juego={destacado} ahora={ahora} />}

      <section id="gratis">
        <h2>Gratis</h2>
        <Filtros elegida={tienda} />
        <p className="solo-lector" role="status">
          {visibles.length === 1 ? "1 juego" : `${visibles.length} juegos`}
        </p>

        {visibles.length > 0 ? (
          <div className="rejilla">
            {enRejilla.map((juego) => (
              <TarjetaJuego key={juego.enlace} juego={juego} ahora={ahora} />
            ))}
          </div>
        ) : todos.length > 0 ? (
          <Aviso
            titulo="Sin resultados"
            mensaje="Ningún juego coincide con la búsqueda o la tienda."
            boton="Quitar filtros"
            alPulsar={quitarFiltros}
          />
        ) : (
          <Aviso titulo="Hoy no hay juegos gratis" mensaje="Vuelve pronto: la lista cambia seguido." />
        )}
      </section>
    </>
  );
}
