// Cuándo esconder el encabezado al desplazarse (solo tiene efecto en celular, ver globals.css)

export type Estado = { escondido: boolean; ancla: number }; // ancla: punto desde el que se mide el cambio

const BAJADA = 8; // px hacia abajo para esconderlo
const SUBIDA = 4; // basta con subir un poco para que vuelva

// y: desplazamiento actual. retener: hay foco de teclado o una búsqueda, no se esconde
export function alDesplazar({ escondido, ancla }: Estado, y: number, alto: number, retener: boolean): Estado {
  if (retener || y <= alto) return { escondido: false, ancla: y };
  if (escondido) {
    if (ancla - y >= SUBIDA) return { escondido: false, ancla: y };
    return { escondido, ancla: Math.max(ancla, y) };
  }
  if (y - ancla >= BAJADA) return { escondido: true, ancla: y };
  return { escondido, ancla: Math.min(ancla, y) };
}
