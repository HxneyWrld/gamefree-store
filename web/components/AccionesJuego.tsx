"use client";

// Lo que depende del visitante: la hora, lo que ya reclamó y el recordatorio
import { esIndie, type Juego } from "@/lib/juegos";
import { useReclamados } from "@/lib/reclamados";
import { crearEvento, enlaceGoogle } from "@/lib/recordatorio";
import { useAhora } from "@/lib/reloj";
import { SITIO } from "@/lib/sitio";
import { venceEnPoco } from "@/lib/tiempo";
import BotonReclamado from "./BotonReclamado";
import CuentaRegresiva from "./CuentaRegresiva";
import EnlaceTelegram from "./EnlaceTelegram";

export default function AccionesJuego({ juego }: { juego: Juego }) {
  const ahora = useAhora();
  const reclamados = useReclamados();
  const vencido = ahora > 0 && juego.fin !== null && Date.parse(juego.fin) <= ahora;
  const evento = ahora ? crearEvento(juego, `${SITIO}/juego/${juego.id}`, ahora) : null;

  return (
    <div className={ahora && venceEnPoco(juego, ahora) ? "pronto-vence" : undefined}>
      {vencido ? (
        <p className="atrasada">Esta oferta ya venció.</p>
      ) : (
        ahora > 0 && juego.fin && <CuentaRegresiva juego={juego} ahora={ahora} />
      )}
      <div className="acciones">
        <a
          className="boton"
          href={juego.enlace}
          target="_blank"
          rel="noopener"
          data-evento="ir_a_la_oferta"
          data-juego={juego.nombre}
          data-tienda={juego.tienda}
        >
          Ir a la oferta
        </a>
        <BotonReclamado
          nombre={juego.nombre}
          reclamado={reclamados.ids.has(juego.id)}
          alPulsar={() => reclamados.alternar(juego.id)}
        />
      </div>
      {evento && (
        <p className="recordar">
          <strong>Recuérdamelo:</strong>
          <a href={enlaceGoogle(evento)} target="_blank" rel="noopener">
            Google Calendar
          </a>
          <a href={`/juego/${juego.id}/recordatorio.ics`}>Otro calendario (.ics)</a>
        </p>
      )}
      {/* los indies no se avisan por el canal */}
      {!esIndie(juego) && (
        <EnlaceTelegram lugar="ficha" className="linea-telegram">Avisos de juegos nuevos por Telegram</EnlaceTelegram>
      )}
    </div>
  );
}
