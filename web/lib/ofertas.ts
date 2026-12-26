// Ofertas con descuento. Las guarda el recolector desde CheapShark; aquí solo se leen.
import { configuracion } from "./juegos";

export const TIENDAS_OFERTAS = ["Steam", "GOG", "Epic"] as const;

export type Oferta = {
  id: string;
  tienda: (typeof TIENDAS_OFERTAS)[number];
  titulo: string;
  precio: number; // en dólares, precio de EE. UU.
  precio_normal: number;
  descuento: number;
  url_imagen: string | null;
  enlace: string; // redirección de CheapShark
  recolectado_en: string;
};

// Una oferta que no se ha vuelto a confirmar en este tiempo no se muestra (igual que en supabase/ofertas.sql)
const VIGENCIA = 12 * 3600 * 1000;
export const esReciente = (oferta: Oferta, ahora: number) => ahora - Date.parse(oferta.recolectado_en) < VIGENCIA;

const ejemplo = (id: string, tienda: Oferta["tienda"], titulo: string, precio: number): Oferta => ({
  id,
  tienda,
  titulo,
  precio,
  precio_normal: 19.99,
  descuento: Math.floor((1 - precio / 19.99) * 100),
  url_imagen: null,
  enlace: "https://www.cheapshark.com",
  recolectado_en: new Date().toISOString(),
});

export async function obtenerOfertas(): Promise<{ ofertas: Oferta[]; generado: number }> {
  const config = configuracion();
  const generado = Date.now();
  // Sin Supabase: títulos inventados, para trabajar en la página
  if (!config) {
    const ofertas = [ejemplo("1", "Steam", "Juego de ejemplo", 1.99), ejemplo("2", "GOG", "Otro ejemplo", 3.99)];
    return { ofertas, generado };
  }

  // Ante un error, lista vacía: es preferible a mostrar ofertas viejas o romper la compilación
  try {
    const respuesta = await fetch(`${config.url}/rest/v1/ofertas?select=*&order=descuento.desc,titulo`, {
      headers: { apikey: config.clave },
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 900 },
    });
    if (!respuesta.ok) throw new Error(`Supabase respondió ${respuesta.status}`);
    const filas: Oferta[] = await respuesta.json();
    return { ofertas: filas.filter((o) => esReciente(o, generado)), generado };
  } catch (error) {
    console.error("No se pudieron leer las ofertas:", error);
    return { ofertas: [], generado };
  }
}
