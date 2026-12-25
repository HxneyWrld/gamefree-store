import type { Juego } from "@/lib/juegos";
import { textoRestante, venceEnPoco } from "@/lib/tiempo";
import BarraTiempo from "./BarraTiempo";
import Portada from "./Portada";

export default function TarjetaJuego({ juego, ahora }: { juego: Juego; ahora: number }) {
  const urgente = venceEnPoco(juego, ahora);

  return (
    <a
      className={urgente ? "tarjeta pronto-vence" : "tarjeta"}
      href={juego.enlace}
      target="_blank"
      rel="noopener"
    >
      <Portada key={juego.portada ?? juego.enlace} juego={juego} />
      <h3 translate="no">{juego.nombre}</h3>
      <p>{juego.tienda}</p>
      <p className="tiempo">{textoRestante(juego, ahora)}</p>
      {juego.fin && <BarraTiempo juego={juego} ahora={ahora} />}
    </a>
  );
}
