import Link from "next/link";
import { usaDatosDeEjemplo } from "@/lib/juegos";
import { CANAL_TELEGRAM } from "@/lib/sitio";

export default function PieDePagina() {
  return (
    <footer>
      <div className="ancho">
        <p>
          <strong>gamefree</strong> reúne juegos de pago que están gratis por tiempo limitado en Steam, Epic Games
          Store y GOG.
        </p>
        <nav aria-label="Pie de página">
          <ul>
            <li>
              <Link href="/">Inicio</Link>
            </li>
            {CANAL_TELEGRAM && (
              <li>
                <a href={CANAL_TELEGRAM} target="_blank" rel="noopener">
                  Canal de Telegram
                </a>
              </li>
            )}
            <li>
              <Link href="/creditos">Créditos</Link>
            </li>
          </ul>
        </nav>
        <p>
          <small>Las marcas y portadas son de sus dueños.</small>
        </p>
        {usaDatosDeEjemplo() && (
          <p>Datos de ejemplo guardados el 25/12/2026; la disponibilidad puede haber cambiado.</p>
        )}
      </div>
    </footer>
  );
}
