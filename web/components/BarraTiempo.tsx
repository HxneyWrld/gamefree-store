import type { Juego } from "@/lib/juegos";
import { anchoBarra } from "@/lib/tiempo";

// Es un apoyo visual: el tiempo ya está escrito en el texto
export default function BarraTiempo({ juego, ahora }: { juego: Juego; ahora: number }) {
  return (
    <div className="barra" aria-hidden="true">
      <i style={{ width: `${anchoBarra(juego, ahora)}%` }} />
    </div>
  );
}
