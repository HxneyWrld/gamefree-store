"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { TIENDAS, type Juego } from "@/lib/juegos";
import { useReclamados } from "@/lib/reclamados";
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
  const reclamados = useReclamados();
  // El último marcado mientras se ocultan, para poder deshacer
  const [oculto, setOculto] = useState<Juego | null>(null);
  if (!ahora) return <Esqueleto />;

  const tienda = TIENDAS.find((t) => t === parametros.get("tienda")) ?? "";
  const texto = normalizar(parametros.get("q") ?? "");

  const todos = vigentes(juegos, ahora);
  const marcados = todos.filter((j) => reclamados.ids.has(j.id)).length;
  const disponibles = reclamados.ocultar ? todos.filter((j) => !reclamados.ids.has(j.id)) : todos;
  const destacado = disponibles.find((j) => j.fin);
  const visibles = disponibles.filter(
    (j) => (!tienda || j.tienda === tienda) && normalizar(j.nombre).includes(texto),
  );
  // Sin filtro ni búsqueda, el destacado ya está arriba y no se repite
  const enRejilla = !tienda && !texto ? visibles.filter((j) => j !== destacado) : visibles;

  function quitarFiltros() {
    cambiarParametro("tienda", "");
    cambiarParametro("q", "");
  }

  function alternar(juego: Juego) {
    setOculto(reclamados.ocultar && !reclamados.ids.has(juego.id) ? juego : null);
    reclamados.alternar(juego.id);
  }

  const atrasada = actualizado !== null && ahora - Date.parse(actualizado) > UN_DIA;

  return (
    <>
      {atrasada && (
        <p className="atrasada" role="status">
          La lista lleva más de un día sin actualizarse: puede haber cambios en las tiendas.
        </p>
      )}
      {destacado && (
        <Destacado
          juego={destacado}
          ahora={ahora}
          reclamado={reclamados.ids.has(destacado.id)}
          alAlternar={() => alternar(destacado)}
        />
      )}

      <section id="gratis">
        <h2>Gratis</h2>
        <Filtros elegida={tienda} />
        {(marcados > 0 || reclamados.ocultar) && (
          <label className="ocultar">
            <input
              type="checkbox"
              checked={reclamados.ocultar}
              onChange={(e) => {
                setOculto(null);
                reclamados.cambiarOcultar(e.target.checked);
              }}
            />
            Ocultar los que ya reclamé ({marcados})
          </label>
        )}
        {oculto && reclamados.ocultar && reclamados.ids.has(oculto.id) && (
          <p className="deshacer" role="status">
            Ocultaste «{oculto.nombre}».
            {/* recibe el foco porque la tarjeta que lo tenía desaparece */}
            <button key={oculto.id} ref={(b) => b?.focus()} type="button" onClick={() => alternar(oculto)}>
              Deshacer
            </button>
          </p>
        )}
        <p className="solo-lector" role="status">
          {visibles.length === 1 ? "1 juego" : `${visibles.length} juegos`}
        </p>

        {visibles.length > 0 ? (
          <div className="rejilla">
            {enRejilla.map((juego) => (
              <TarjetaJuego
                key={juego.id}
                juego={juego}
                ahora={ahora}
                reclamado={reclamados.ids.has(juego.id)}
                alAlternar={() => alternar(juego)}
              />
            ))}
          </div>
        ) : todos.length > 0 && disponibles.length === 0 ? (
          <Aviso
            titulo="Ya reclamaste todo"
            mensaje="No te queda ningún juego gratis por reclamar."
            boton="Mostrar reclamados"
            alPulsar={() => reclamados.cambiarOcultar(false)}
          />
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
