"use client";

import { useSearchParams } from "next/navigation";
import { esReciente, TIENDAS_OFERTAS, type Oferta } from "@/lib/ofertas";
import { useAhora } from "@/lib/reloj";
import { useConTransicion } from "@/lib/transicion";
import { cambiarParametro } from "@/lib/url";
import Aviso from "./Aviso";
import Filtros from "./Filtros";
import TarjetaOferta from "./TarjetaOferta";

type Propiedades = { ofertas: Oferta[]; generado: number };

export default function Ofertas(props: Propiedades) {
  return <OfertasVista {...props} filtroTienda={useSearchParams().get("tienda")} />;
}

// No lee la dirección, así el servidor puede dibujarla con todas las ofertas
export function OfertasVista({ ofertas, generado, filtroTienda = null }: Propiedades & { filtroTienda?: string | null }) {
  const reloj = useAhora(); // 0 en el servidor y mientras hidrata
  const tienda = TIENDAS_OFERTAS.find((t) => t === filtroTienda) ?? "";
  // La página puede llevar tiempo abierta o guardada
  const recientes = ofertas.filter((o) => esReciente(o, reloj || generado));
  const visibles = recientes.filter((o) => !tienda || o.tienda === tienda);
  const ids = JSON.parse(useConTransicion(JSON.stringify(visibles.map((o) => o.id)), reloj > 0)) as string[];
  const porId = new Map(ofertas.map((o) => [o.id, o]));

  return (
    <>
      <div className="cabecera-lista">
        <Filtros elegida={tienda} opciones={TIENDAS_OFERTAS} />
      </div>
      <p className="solo-lector" role="status">
        {visibles.length === 1 ? "1 oferta" : `${visibles.length} ofertas`}
      </p>
      {ids.length > 0 ? (
        <div className="rejilla">
          {ids.flatMap((id) => {
            const oferta = porId.get(id);
            return oferta ? <TarjetaOferta key={id} oferta={oferta} /> : [];
          })}
        </div>
      ) : recientes.length > 0 ? (
        <Aviso
          titulo="Sin ofertas en esta tienda"
          mensaje="Mira las de las otras tiendas."
          boton="Ver todas"
          alPulsar={() => cambiarParametro("tienda", "")}
        />
      ) : (
        <Aviso titulo="No hay ofertas ahora" mensaje="Vuelve más tarde: se actualizan varias veces al día." />
      )}
    </>
  );
}
