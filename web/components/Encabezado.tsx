import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Buscador from "./Buscador";
import EnlaceTelegram from "./EnlaceTelegram";

export default function Encabezado() {
  return (
    <header className="encabezado">
      <div className="ancho">
        <Link className="logo" href="/">
          <Image src="/simbolo.svg" alt="" width={34} height={34} />
          <Image src="/logo.svg" alt="gamefree" width={118} height={34} />
        </Link>
        <nav aria-label="Secciones">
          <Link href="/#gratis">Gratis</Link>
          <span className="proximamente">
            Ofertas<small>Pronto</small>
          </span>
          <EnlaceTelegram lugar="menu" className="menu-telegram">
            <span>
              <span className="largo">Avisos por </span>Telegram
            </span>
          </EnlaceTelegram>
        </nav>
        <Suspense
          fallback={
            // del mismo tamaño que el buscador, para que nada se mueva al cargar
            <div className="buscar">
              <input type="search" placeholder="Buscar juego…" aria-label="Buscar juego" disabled />
            </div>
          }
        >
          <Buscador />
        </Suspense>
      </div>
    </header>
  );
}
