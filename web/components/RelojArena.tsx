// Reloj de arena en píxeles, con las mismas piezas del logo. La arena de arriba es lo que queda.
// Es un apoyo visual: el tiempo ya está escrito en el texto.
import type { Juego } from "@/lib/juegos";
import { GRANOS, granosArriba } from "@/lib/tiempo";

const VIDRIO =
  "M0 0h9v1h-9zM1 1h1v2h-1zM7 1h1v2h-1zM2 3h1v1h-1zM6 3h1v1h-1zM3 4h1v1h-1zM5 4h1v1h-1zM3 6h1v1h-1zM5 6h1v1h-1zM2 7h1v1h-1zM6 7h1v1h-1zM1 8h1v2h-1zM7 8h1v2h-1zM0 10h9v1h-9z";

// Posición [x, y] de cada grano, en el orden en que se llena cada cámara desde abajo
const ARRIBA = [[4, 4], [4, 3], [3, 3], [5, 3], [4, 2], [3, 2], [5, 2], [2, 2], [6, 2]];
const ABAJO = [[4, 9], [3, 9], [5, 9], [2, 9], [6, 9], [4, 8], [3, 8], [5, 8], [4, 7]];

export default function RelojArena({ juego, ahora }: { juego: Juego; ahora: number }) {
  // Sin fecha límite: el vidrio en gris, sin arena
  const conFecha = juego.fin !== null;
  const arriba = conFecha ? granosArriba(juego, ahora) : 0;
  const granos = conFecha ? [...ARRIBA.slice(0, arriba), ...ABAJO.slice(0, GRANOS - arriba)] : [];

  return (
    <svg
      className={conFecha ? "reloj-arena" : "reloj-arena quieto"}
      viewBox="0 0 9 11"
      width="22.5"
      height="27.5"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path className="vidrio" d={VIDRIO} />
      {granos.map(([x, y]) => (
        <rect key={`${x}-${y}`} className="arena" x={x} y={y} width="1" height="1" />
      ))}
      {/* el grano que va cayendo */}
      {conFecha && <rect className="arena cae" x="4" y="5" width="1" height="1" />}
    </svg>
  );
}
