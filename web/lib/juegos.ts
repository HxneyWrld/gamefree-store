export const TIENDAS = ["Steam", "Epic", "GOG"] as const;
export type Tienda = (typeof TIENDAS)[number];

export type Juego = {
  nombre: string;
  tienda: Tienda;
  antes: number | null; // precio anterior en dólares
  inicio: string | null; // cuándo empezó la promoción
  fin: string | null; // solo si estadoFin es "con_fecha"
  estadoFin: "con_fecha" | "sin_limite" | "desconocida";
  portada: string | null;
  enlace: string;
};

export type Lista = {
  juegos: Juego[];
  actualizado: string | null; // última recolección; null con los datos de ejemplo
};

// Una fila de la tabla `juegos` (ver supabase/esquema.sql)
type Fila = {
  nombre: string;
  tienda: Tienda;
  solo_movil: boolean;
  precio_anterior: number | null;
  inicio: string | null;
  fin: string | null;
  estado_fin: Juego["estadoFin"];
  url_imagen: string | null;
  enlace: string;
  recolectado_en: string;
};

const COLUMNAS = "nombre,tienda,solo_movil,precio_anterior,inicio,fin,estado_fin,url_imagen,enlace,recolectado_en";

// Datos de ejemplo para trabajar sin Supabase (muestra de GamerPower del 25/12/2026)
const MUESTRA: Juego[] = [
  {
    nombre: "DEATHLOOP",
    tienda: "Epic",
    antes: 59.99,
    inicio: "2026-12-25T11:01:00Z",
    fin: "2026-12-26T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3183.jpg",
    enlace: "https://www.gamerpower.com/open/deathloop-epic-games-giveaway",
  },
  {
    nombre: "Memoria",
    tienda: "GOG",
    antes: 19.99,
    inicio: "2026-12-25T09:38:18Z",
    fin: "2026-12-28T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3910.jpg",
    enlace: "https://www.gamerpower.com/open/memoria-gog-giveaway",
  },
  {
    nombre: "Calico (móvil)",
    tienda: "Epic",
    antes: 11.99,
    inicio: "2026-12-24T11:13:22Z",
    fin: "2026-12-31T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3909.jpg",
    enlace: "https://www.gamerpower.com/open/calico-mobile-giveaway",
  },
  {
    nombre: "Courier of the Dead",
    tienda: "Epic",
    antes: 6.99,
    inicio: "2026-12-15T18:42:05Z",
    fin: "2027-01-03T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3887.jpg",
    enlace: "https://www.gamerpower.com/open/courier-of-the-dead-epic-games-giveaway",
  },
  {
    nombre: "Bunnyhop",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-14T17:50:51Z",
    fin: "2026-12-31T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3886.jpg",
    enlace: "https://www.gamerpower.com/open/bunnyhop-epic-games-giveaway",
  },
  {
    nombre: "PInlody Midnight Gold",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:59:19Z",
    fin: "2027-01-09T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3877.jpg",
    enlace: "https://www.gamerpower.com/open/pinlody-midnight-gold-epic-games-giveaway",
  },
  {
    nombre: "Wondering Heart",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:50:37Z",
    fin: "2027-01-09T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3876.jpg",
    enlace: "https://www.gamerpower.com/open/wondering-heart-epic-games-giveaway",
  },
  {
    nombre: "Dwarven Realms",
    tienda: "Steam",
    antes: 9.99,
    inicio: "2026-07-16T13:15:06Z",
    fin: null,
    estadoFin: "sin_limite",
    portada: "/portadas/3716.jpg",
    enlace: "https://www.gamerpower.com/open/dwarven-realms-steam-key-giveaway",
  },
];

// Estas variables no llevan NEXT_PUBLIC: solo existen en el servidor
function configuracion() {
  const url = process.env.SUPABASE_URL;
  const clave = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (url && clave) return { url: url.replace(/\/+$/, ""), clave };
  // En Vercel o con una sola variable es un error: no se muestran datos de ejemplo
  if (url || clave || process.env.VERCEL) {
    throw new Error("Faltan SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY");
  }
  return null;
}

export const usaDatosDeEjemplo = () => configuracion() === null;

export async function obtenerJuegos(): Promise<Lista> {
  const config = configuracion();
  if (!config) return { juegos: MUESTRA, actualizado: null };

  // RLS ya deja fuera los vencidos y los retirados
  const respuesta = await fetch(`${config.url}/rest/v1/juegos?select=${COLUMNAS}`, {
    headers: { apikey: config.clave },
    signal: AbortSignal.timeout(10_000), // mejor un error que cargar para siempre
    next: { revalidate: 900 },
  });
  if (!respuesta.ok) throw new Error(`Supabase respondió ${respuesta.status}`);
  const filas: Fila[] = await respuesta.json();

  return {
    juegos: filas.map((f) => ({
      nombre: f.solo_movil ? `${f.nombre} (móvil)` : f.nombre,
      tienda: f.tienda,
      antes: f.precio_anterior,
      inicio: f.inicio,
      fin: f.fin,
      estadoFin: f.estado_fin,
      portada: f.url_imagen,
      enlace: f.enlace,
    })),
    actualizado: filas.map((f) => f.recolectado_en).sort().at(-1) ?? null,
  };
}
