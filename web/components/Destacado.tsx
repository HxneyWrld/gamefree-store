import type { Juego } from "@/lib/juegos";
import { venceEnPoco } from "@/lib/tiempo";
import CuentaRegresiva from "./CuentaRegresiva";
import Portada from "./Portada";

const precio = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD" });

export default function Destacado({ juego, ahora }: { juego: Juego; ahora: number }) {
  return (
    <section className="destacado" aria-label="Juego que vence antes">
      <Portada key={juego.portada ?? juego.enlace} juego={juego} principal />
      <div className={venceEnPoco(juego, ahora) ? "pronto-vence" : undefined}>
        <p className="etiqueta">Vence primero</p>
        <h2 translate="no">{juego.nombre}</h2>
        <p className="dato">
          {juego.tienda}
          {juego.antes !== null && ` · Antes ${precio.format(juego.antes)}`}
        </p>
        <CuentaRegresiva juego={juego} ahora={ahora} />
        <a className="boton" href={juego.enlace} target="_blank" rel="noopener">
          Ver cómo reclamar
        </a>
      </div>
    </section>
  );
}
