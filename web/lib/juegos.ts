// Las de la lista principal. Itch.io va aparte, en "Indies"
export const TIENDAS = ["Steam", "Epic", "GOG"] as const;
export type Tienda = (typeof TIENDAS)[number] | "Itch.io";
export const esIndie = (juego: { tienda: Tienda }) => juego.tienda === "Itch.io";

export type Juego = {
  id: number;
  nombre: string;
  tienda: Tienda;
  antes: number | null; // precio anterior en dólares
  inicio: string | null; // cuándo empezó la promoción
  fin: string | null; // solo si estadoFin es "con_fecha"
  finVerificado?: boolean; // confirmada con la tienda; si no, es aproximada
  estadoFin: "con_fecha" | "sin_limite" | "desconocida";
  portada: string | null;
  enlace: string;
  descripcion: string | null; // en inglés, como llega
  instrucciones: string | null; // en inglés; lib/pasos.ts las pone en español
};

export type Lista = {
  juegos: Juego[];
  actualizado: string | null; // última recolección; null con los datos de ejemplo
  generado: number; // cuándo armó el servidor la lista
};

// Una fila de la tabla `juegos` (ver supabase/esquema.sql)
type Fila = {
  id: number;
  nombre: string;
  tienda: Tienda;
  solo_movil: boolean;
  precio_anterior: number | null;
  inicio: string | null;
  fin: string | null;
  fin_verificada: boolean;
  estado_fin: Juego["estadoFin"];
  url_imagen: string | null;
  enlace: string;
  recolectado_en: string;
  descripcion: string | null;
  instrucciones: string | null;
};

const COLUMNAS = "id,descripcion,instrucciones,nombre,tienda,solo_movil,precio_anterior,inicio,fin,fin_verificada,estado_fin,url_imagen,enlace,recolectado_en";

// Datos de ejemplo para trabajar sin Supabase (muestra de GamerPower del 25/12/2026)
const MUESTRA: Juego[] = [
  {
    id: 3183,
    nombre: "DEATHLOOP",
    tienda: "Epic",
    antes: 59.99,
    inicio: "2026-12-25T11:01:00Z",
    fin: "2026-12-26T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3183.jpg",
    enlace: "https://www.gamerpower.com/open/deathloop-epic-games-giveaway",
    descripcion: "Are you ready to brake the loop? Score DEATHLOOP for free on Epic Games Store! DEATHLOOP is a popular first person shooter from Arkane Lyon, the studio behind Dishonored.",
    instrucciones: "1. Click the \"Get Giveaway\" button to visit the giveaway page.\n2. Login into your Epic Games Store account.\n3. Click the button to add the game to your library",
  },
  {
    id: 3910,
    nombre: "Memoria",
    tienda: "GOG",
    antes: 19.99,
    inicio: "2026-12-25T09:38:18Z",
    fin: "2026-12-28T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3910.jpg",
    enlace: "https://www.gamerpower.com/open/memoria-gog-giveaway",
    descripcion: "Memoria is free on GOG right now, DRM-free to keep. Memoria is a point-and-click fantasy adventure set in The Dark Eye universe, following two heroes separated by 500 years.",
    instrucciones: "1. Click the button to visit the giveaway page\n2. Click the \"Go to giveaway\" green button and you will be redirected to the GOG home page.\n3. Scroll down until you find the game banner.\n4. Click the \"Get it Free\" button and login into your GOG account to unlock the game.\n5. Make sure to claim it before December 28, 2026!",
  },
  {
    id: 3909,
    nombre: "Calico (móvil)",
    tienda: "Epic",
    antes: 11.99,
    inicio: "2026-12-24T11:13:22Z",
    fin: "2026-12-31T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3909.jpg",
    enlace: "https://www.gamerpower.com/open/calico-mobile-giveaway",
    descripcion: "Calico is a cozy day-in-the-life sim about rebuilding a cat café. It's free on the Epic Games Store mobile app this week, so claim it before the offer ends. Decorate the café, fill it with cute animals and help the townsfolk with their requests.",
    instrucciones: "1. Open the Epic Games Store app on Android or iOS, or the Epic mobile page.\n2. Sign in to your Epic account.\n3. Find Calico in the free games section and tap Get to add it to your library.\n4. Make sure to claim it before December 31, 2026!",
  },
  {
    id: 3887,
    nombre: "Courier of the Dead",
    tienda: "Epic",
    antes: 6.99,
    inicio: "2026-12-15T18:42:05Z",
    fin: "2027-01-03T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3887.jpg",
    enlace: "https://www.gamerpower.com/open/courier-of-the-dead-epic-games-giveaway",
    descripcion: "Some deliveries are heavier than others. Courier of the Dead is a slow-burn psychological adventure game where you carry messages from the dead so their souls can finally rest. It is free to keep on the Epic Games Store for a limited time, so grab it before this route closes for good!",
    instrucciones: "1. Open the Courier of the Dead page on the Epic Games Store\n2. Sign in to your Epic account.\n3. Then click \"Get\" and place the free order to add the game to your library.\n4. Make sure to claim it before January 3, 2027!",
  },
  {
    id: 3886,
    nombre: "Bunnyhop",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-14T17:50:51Z",
    fin: "2026-12-31T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3886.jpg",
    enlace: "https://www.gamerpower.com/open/bunnyhop-epic-games-giveaway",
    descripcion: "Hop into something adorable! Bunnyhop is a cozy little side-scrolling adventure set in Cloverbell Valley, where you'll bounce through all four changing seasons gathering fresh veggies and rescuing your bunny buddies. And right now you can grab it free to keep on the Epic Games Store until December 31, 2026, so don't let this one hop away!",
    instrucciones: "1. Click the button to visit the giveaway page.\n2. Login into your Epic Games Store account.\n3. Click the button to add the game to your library",
  },
  {
    id: 3877,
    nombre: "PInlody Midnight Gold",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:59:19Z",
    fin: "2027-01-09T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3877.jpg",
    enlace: "https://www.gamerpower.com/open/pinlody-midnight-gold-epic-games-giveaway",
    descripcion: "Claim PInlody Midnight Gold for free on Epic Games Store! PInlody Midnight Gold is a 2d pinball game.",
    instrucciones: "1. Click the button to visit the giveaway page.\n2. Login into your Epic Games Store account.\n3. Click the button to add the game to your library",
  },
  {
    id: 3876,
    nombre: "Wondering Heart",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:50:37Z",
    fin: "2027-01-09T23:59:00Z",
    estadoFin: "con_fecha",
    portada: "/portadas/3876.jpg",
    enlace: "https://www.gamerpower.com/open/wondering-heart-epic-games-giveaway",
    descripcion: "Download Wondering Heart for free via Epic Games Store! Wondering Heart is a 2d casual picture puzzle game with 21 illustrated scenes, Check it out!",
    instrucciones: "1. Click the button to visit the giveaway page.\n2. Login into your Epic Games Store account.\n3. Click the button to add the game to your library",
  },
  {
    id: 3716,
    nombre: "Dwarven Realms",
    tienda: "Steam",
    antes: 9.99,
    inicio: "2026-07-16T13:15:06Z",
    fin: null,
    estadoFin: "sin_limite",
    portada: "/portadas/3716.jpg",
    enlace: "https://www.gamerpower.com/open/dwarven-realms-steam-key-giveaway",
    descripcion: "Claim free Steam keys for Dwarven Realms! Dwarven Realms is a 3D action-packed ARPG with epic powers and endless possibilities. Please note this Steam Key giveaway requires 10 ARP (Arena Reward Points) to claim a key. Fortunately, you can earn ARP daily for free.",
    instrucciones: "1. Log in to your free Alienware account and click the button to unlock your key (10 ARP required).\n2. Launch the Steam client and click the Games menu option.\n3. Choose \"activate a Product on Steam\" to redeem your Steam key.",
  },
  {
    id: 3553,
    nombre: "Sleep Demon",
    tienda: "Itch.io",
    antes: 1.99,
    inicio: "2026-12-23T12:00:00Z",
    fin: "2027-01-01T21:14:00Z",
    finVerificado: true,
    estadoFin: "con_fecha",
    portada: null,
    enlace: "https://www.gamerpower.com/open/sleep-demon-itchio-giveaway",
    descripcion: null,
    instrucciones: "1. Click the button to visit the giveaway page.\n2. Sign in to your itch.io account.\n3. Then click Download / Claim to add the game to your library for free.",
  },
  {
    id: 3914,
    nombre: "Labyrinthine Dreams",
    tienda: "Itch.io",
    antes: 5,
    inicio: "2026-12-23T12:00:00Z",
    fin: "2027-01-05T18:00:00Z",
    finVerificado: true,
    estadoFin: "con_fecha",
    portada: null,
    enlace: "https://www.gamerpower.com/open/labyrinthine-dreams-itch-io-giveaway",
    descripcion: null,
    instrucciones: "1. Click the button to visit the giveaway page.\n2. Sign in to your itch.io account.\n3. Then click Download / Claim to add the game to your library for free.",
  },
];

// Estas variables no llevan NEXT_PUBLIC: solo existen en el servidor
export function configuracion() {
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
  if (!config) return { juegos: MUESTRA, actualizado: null, generado: Date.now() };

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
      id: f.id,
      descripcion: f.descripcion,
      instrucciones: f.instrucciones,
      nombre: f.solo_movil ? `${f.nombre} (móvil)` : f.nombre,
      tienda: f.tienda,
      antes: f.precio_anterior,
      inicio: f.inicio,
      fin: f.fin,
      finVerificado: f.fin_verificada,
      estadoFin: f.estado_fin,
      portada: f.url_imagen,
      enlace: f.enlace,
    })),
    actualizado: filas.map((f) => f.recolectado_en).sort().at(-1) ?? null,
    generado: Date.now(),
  };
}

// Un juego vigente, o undefined si no existe, venció o fue retirado
export async function obtenerJuego(id: string): Promise<Juego | undefined> {
  if (!/^\d{1,15}$/.test(id)) return undefined;
  const { juegos } = await obtenerJuegos();
  return juegos.find((j) => j.id === Number(id));
}
