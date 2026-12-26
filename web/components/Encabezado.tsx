import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Buscador from "./Buscador";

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
        </nav>
        <Suspense fallback={<div className="buscar" />}>
          <Buscador />
        </Suspense>
      </div>
    </header>
  );
}
