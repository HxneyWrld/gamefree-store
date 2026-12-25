import Link from "next/link";
import { Suspense } from "react";
import Buscador from "./Buscador";

export default function Encabezado() {
  return (
    <header className="encabezado">
      <div className="ancho">
        <Link className="logo" href="/" translate="no">
          game<span>free</span>
        </Link>
        <nav aria-label="Secciones">
          <a href="#gratis">Gratis</a>
          <span className="proximamente">
            Ofertas<small>Pronto</small>
          </span>
        </nav>
        <Suspense fallback={<div className="buscar" />}>
          <Buscador />
        </Suspense>
      </div>
    </header>
  );
}
