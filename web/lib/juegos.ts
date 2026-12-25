export const TIENDAS = ["Steam", "Epic", "GOG"] as const;
export type Tienda = (typeof TIENDAS)[number];

export type Juego = {
  nombre: string;
  tienda: Tienda;
  antes: number | null; // precio anterior en dólares
  inicio: string; // cuándo empezó la promoción
  fin: string | null; // null = sin fecha límite
  portada: string;
  enlace: string;
};

// Muestra de GamerPower guardada el 25/12/2026. En el paso 5 se cambia por Supabase.
const MUESTRA: Juego[] = [
  {
    nombre: "DEATHLOOP",
    tienda: "Epic",
    antes: 59.99,
    inicio: "2026-12-25T11:01:00",
    fin: "2026-12-26T23:59:00",
    portada: "/portadas/3183.jpg",
    enlace: "https://www.gamerpower.com/open/deathloop-epic-games-giveaway",
  },
  {
    nombre: "Memoria",
    tienda: "GOG",
    antes: 19.99,
    inicio: "2026-12-25T09:38:18",
    fin: "2026-12-28T23:59:00",
    portada: "/portadas/3910.jpg",
    enlace: "https://www.gamerpower.com/open/memoria-gog-giveaway",
  },
  {
    nombre: "Calico (móvil)",
    tienda: "Epic",
    antes: 11.99,
    inicio: "2026-12-24T11:13:22",
    fin: "2026-12-31T23:59:00",
    portada: "/portadas/3909.jpg",
    enlace: "https://www.gamerpower.com/open/calico-mobile-giveaway",
  },
  {
    nombre: "Courier of the Dead",
    tienda: "Epic",
    antes: 6.99,
    inicio: "2026-12-15T18:42:05",
    fin: "2027-01-03T23:59:00",
    portada: "/portadas/3887.jpg",
    enlace: "https://www.gamerpower.com/open/courier-of-the-dead-epic-games-giveaway",
  },
  {
    nombre: "Bunnyhop",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-14T17:50:51",
    fin: "2026-12-31T23:59:00",
    portada: "/portadas/3886.jpg",
    enlace: "https://www.gamerpower.com/open/bunnyhop-epic-games-giveaway",
  },
  {
    nombre: "PInlody Midnight Gold",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:59:19",
    fin: "2027-01-09T23:59:00",
    portada: "/portadas/3877.jpg",
    enlace: "https://www.gamerpower.com/open/pinlody-midnight-gold-epic-games-giveaway",
  },
  {
    nombre: "Wondering Heart",
    tienda: "Epic",
    antes: 4.99,
    inicio: "2026-12-09T20:50:37",
    fin: "2027-01-09T23:59:00",
    portada: "/portadas/3876.jpg",
    enlace: "https://www.gamerpower.com/open/wondering-heart-epic-games-giveaway",
  },
  {
    nombre: "Dwarven Realms",
    tienda: "Steam",
    antes: 9.99,
    inicio: "2026-07-16T13:15:06",
    fin: null,
    portada: "/portadas/3716.jpg",
    enlace: "https://www.gamerpower.com/open/dwarven-realms-steam-key-giveaway",
  },
];

export async function obtenerJuegos(): Promise<Juego[]> {
  return MUESTRA;
}
