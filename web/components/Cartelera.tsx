"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { esIndie, TIENDAS, type Juego } from "@/lib/juegos";
import { useReclamados } from "@/lib/reclamados";
import { useAhora } from "@/lib/reloj";
import { useConTransicion } from "@/lib/transicion";
import { vigentes } from "@/lib/tiempo";
import { cambiarParametro } from "@/lib/url";
import Aviso from "./Aviso";
import BloqueTelegram from "./BloqueTelegram";
import Destacado from "./Destacado";
import Filtros from "./Filtros";
import TarjetaJuego from "./TarjetaJuego";

// Para que la búsqueda ignore mayúsculas y tildes
const normalizar = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();

const UN_DIA = 24 * 3600 * 1000;

// generado: cuándo armó el servidor la página; sirve de hora hasta saber la del visitante
type Propiedades = { juegos: Juego[]; actualizado: string | null; generado: number };

export default function Cartelera(props: Propiedades) {
  const parametros = useSearchParams();
  return (
    <CarteleraVista {...props} filtroTienda={parametros.get("tienda")} busqueda={parametros.get("q")} />
  );
}

// No lee la dirección, así el servidor puede dibujarla con todos los juegos
export function CarteleraVista({
  juegos,
  actualizado,
  generado,
  filtroTienda = null,
  busqueda = null,
}: Propiedades & { filtroTienda?: string | null; busqueda?: string | null }) {
  const reloj = useAhora(); // 0 en el servidor y mientras hidrata
  const ahora = reloj || generado;
  const reclamados = useReclamados();
  // El último marcado mientras se ocultan, para poder deshacer
  const [oculto, setOculto] = useState<Juego | null>(null);

  // "Indies" no es una tienda: deja solo la sección de abajo
  const tienda = [...TIENDAS, "Indies" as const].find((t) => t === filtroTienda) ?? "";
  const texto = normalizar(busqueda ?? "");

  const todos = vigentes(juegos, ahora);
  const marcados = todos.filter((j) => reclamados.ids.has(j.id)).length;
  const disponibles = reclamados.ocultar ? todos.filter((j) => !reclamados.ids.has(j.id)) : todos;
  // Los indies no entran al destacado
  const principales = disponibles.filter((j) => !esIndie(j));
  const destacado = principales.find((j) => j.fin);
  const coincide = (j: Juego) => normalizar(j.nombre).includes(texto);
  const visibles = principales.filter((j) => (!tienda || j.tienda === tienda) && coincide(j));
  const indies = !tienda || tienda === "Indies" ? disponibles.filter((j) => esIndie(j) && coincide(j)) : [];
  const total = visibles.length + indies.length;
  // Sin filtro ni búsqueda, el destacado ya está arriba y no se repite
  const enRejilla = !tienda && !texto ? visibles.filter((j) => j !== destacado) : visibles;
  const sinTarjetas = total > 0 ? "" : todos.length === 0 ? "vacio" : disponibles.length === 0 ? "todo" : "filtros";

  // Qué juegos se ven, sin la hora: así solo se anima cuando entra, sale o cambia de sitio alguno
  const ids = (lista: Juego[]) => lista.map((j) => j.id);
  const [idDestacado, idsRejilla, idsIndies, motivo] = JSON.parse(
    useConTransicion(JSON.stringify([destacado?.id ?? null, ids(enRejilla), ids(indies), sinTarjetas]), reloj > 0),
  ) as [number | null, number[], number[], string];
  const porId = new Map(juegos.map((j) => [j.id, j]));
  const arriba = idDestacado === null ? undefined : porId.get(idDestacado);
  const juegosDe = (lista: number[]) => lista.flatMap((id) => porId.get(id) ?? []);

  const rejilla = (lista: number[]) => (
    <div className="rejilla">
      {juegosDe(lista).map((juego) => (
        <TarjetaJuego
          key={juego.id}
          juego={juego}
          ahora={ahora}
          reclamado={reclamados.ids.has(juego.id)}
          alAlternar={() => alternar(juego)}
        />
      ))}
    </div>
  );

  function quitarFiltros() {
    cambiarParametro("tienda", "");
    cambiarParametro("q", "");
  }

  function alternar(juego: Juego) {
    setOculto(reclamados.ocultar && !reclamados.ids.has(juego.id) ? juego : null);
    reclamados.alternar(juego.id);
  }

  const atrasada = actualizado !== null && reloj > 0 && reloj - Date.parse(actualizado) > UN_DIA;

  return (
    <>
      {atrasada && (
        <p className="atrasada" role="status">
          La lista lleva más de un día sin actualizarse: puede haber cambios en las tiendas.
        </p>
      )}
      {arriba && (
        <Destacado
          juego={arriba}
          ahora={ahora}
          reclamado={reclamados.ids.has(arriba.id)}
          alAlternar={() => alternar(arriba)}
        />
      )}

      <BloqueTelegram />

      <section id="gratis">
        <div className="cabecera-lista">
          <h2>Gratis</h2>
          <Filtros elegida={tienda} />
        </div>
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
          {total === 1 ? "1 juego" : `${total} juegos`}
        </p>

        {!motivo ? (
          rejilla(idsRejilla)
        ) : motivo === "todo" ? (
          <Aviso
            titulo="Ya reclamaste todo"
            mensaje="No te queda ningún juego gratis por reclamar."
            boton="Mostrar reclamados"
            alPulsar={() => reclamados.cambiarOcultar(false)}
          />
        ) : motivo === "filtros" ? (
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

      {idsIndies.length > 0 && (
        <section id="indies" aria-labelledby="titulo-indies">
          <div className="cabecera-indies">
            <h2 id="titulo-indies">Indies</h2>
            <p className="dato">Juegos de estudios independientes en itch.io.</p>
          </div>
          {rejilla(idsIndies)}
        </section>
      )}
    </>
  );
}
