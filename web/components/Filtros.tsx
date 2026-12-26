import { TIENDAS } from "@/lib/juegos";
import { cambiarParametro } from "@/lib/url";

export default function Filtros({ elegida }: { elegida: string }) {
  return (
    <div className="filtros" role="group" aria-label="Filtrar por tienda">
      {["", ...TIENDAS, "Indies"].map((tienda) => (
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
