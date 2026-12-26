import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada · gamefree" };

export default function NoEncontrada() {
  return (
    <div className="aviso bloque-error">
      <h1>Esta página no existe</h1>
      <p>Puede que el enlace esté mal escrito.</p>
      <Link className="boton" href="/">
        Ver los juegos gratis de hoy
      </Link>
    </div>
  );
}
