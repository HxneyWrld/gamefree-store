import Link from "next/link";
import type { Juego } from "@/lib/juegos";
import { armarPasos } from "@/lib/pasos";
import { venceEnPoco } from "@/lib/tiempo";
import BotonReclamado from "./BotonReclamado";
import CuentaRegresiva from "./CuentaRegresiva";
import Portada from "./Portada";
import Sello from "./Sello";

const precio = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD" });

type Propiedades = { juego: Juego; ahora: number; reclamado: boolean; alAlternar: () => void };

export default function Destacado({ juego, ahora, reclamado, alAlternar }: Propiedades) {
  return (
    <section
      key={juego.id}
      className="destacado"
      aria-label="Juego que vence antes"
      style={{ viewTransitionName: `destacado-${juego.id}` }}
    >
      <Portada key={juego.portada ?? juego.enlace} juego={juego} principal />
      <div className={venceEnPoco(juego, ahora) ? "pronto-vence" : undefined}>
        <p className="etiqueta">Vence primero</p>
        <h2 translate="no">{juego.nombre}</h2>
        <p className="dato">
          {juego.tienda}
          {juego.antes !== null && ` · Antes ${precio.format(juego.antes)}`}
        </p>
        <Sello sello={armarPasos(juego.instrucciones, juego.tienda).sello} />
        <CuentaRegresiva juego={juego} ahora={ahora} />
        <div className="acciones">
          <Link className="boton" href={`/juego/${juego.id}`}>
            Ver cómo reclamar
          </Link>
          <BotonReclamado nombre={juego.nombre} reclamado={reclamado} alPulsar={alAlternar} />
        </div>
      </div>
    </section>
  );
}
