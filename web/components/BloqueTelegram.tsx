import { CANAL_TELEGRAM } from "@/lib/sitio";
import EnlaceTelegram from "./EnlaceTelegram";

export default function BloqueTelegram() {
  if (!CANAL_TELEGRAM) return null;

  return (
    <aside className="canal" aria-label="Avisos por Telegram">
      <p>
        <strong>¿No quieres perderte ninguno?</strong> Te avisamos por Telegram cuando salga un juego gratis en Steam, Epic o GOG.
      </p>
      <EnlaceTelegram lugar="portada" className="boton-canal">Unirme al canal</EnlaceTelegram>
    </aside>
  );
}
