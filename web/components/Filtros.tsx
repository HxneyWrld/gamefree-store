import { TIENDAS } from "@/lib/juegos";
import { cambiarParametro } from "@/lib/url";

type Propiedades = { elegida: string; opciones?: readonly string[] };

export default function Filtros({ elegida, opciones = [...TIENDAS, "Indies"] }: Propiedades) {
  return (
    <div className="filtros" role="group" aria-label="Filtrar por tienda">
      {["", ...opciones].map((tienda) => (
        <button
          key={tienda}
          type="button"
          aria-pressed={elegida === tienda}
          onClick={() => cambiarParametro("tienda", tienda)}
        >
          {tienda || "Todas"}
        </button>
      ))}
    </div>
  );
}
