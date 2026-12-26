import Link from "next/link";

export default function NoDisponible() {
  return (
    <div className="aviso bloque-error">
      <h1>Esta oferta ya no está disponible</h1>
      <p>Puede que haya vencido o que la tienda la haya retirado.</p>
      <Link className="boton" href="/">
        Ver los juegos gratis de hoy
      </Link>
    </div>
  );
}
