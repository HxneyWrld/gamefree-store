import Link from "next/link";
import type { Juego } from "@/lib/juegos";
import { armarPasos } from "@/lib/pasos";
import { textoRestante, venceEnPoco } from "@/lib/tiempo";
import MarcaReclamado from "./MarcaReclamado";
import Portada from "./Portada";
import RelojArena from "./RelojArena";

type Propiedades = { juego: Juego; ahora: number; reclamado: boolean; alAlternar: () => void };

export default function TarjetaJuego({ juego, ahora, reclamado, alAlternar }: Propiedades) {
  const clases = ["tarjeta", venceEnPoco(juego, ahora) && "pronto-vence", reclamado && "reclamado"];

  // En la tarjeta solo se avisa la excepción: pedir registro en otro sitio
  const sello = armarPasos(juego.instrucciones, juego.tienda).sello;

  return (
    <article className={clases.filter(Boolean).join(" ")} style={{ viewTransitionName: `juego-${juego.id}` }}>
      {/* La marca va fuera del enlace: no se puede poner un botón dentro de otro control */}
      <Link href={`/juego/${juego.id}`}>
        <Portada key={juego.portada ?? juego.enlace} juego={juego} />
        <h3 translate="no">{juego.nombre}</h3>
        <p>{juego.tienda}</p>
        <div className="plazo">
          <RelojArena juego={juego} ahora={ahora} />
          <p className="tiempo">{textoRestante(juego, ahora)}</p>
        </div>
      </Link>
      {sello === "otro-sitio" && <span className="sello">Pide registro</span>}
      <MarcaReclamado nombre={juego.nombre} reclamado={reclamado} alPulsar={alAlternar} />
    </article>
  );
}
