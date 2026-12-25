import type { Juego } from "./juegos";

const HORA = 3600 * 1000;
const ESCALA_BARRA = 14 * 24 * HORA; // barra llena = 14 días o más, igual para todos

// Las fechas vienen en UTC; sin fecha cuenta como "no vence"
const final = (juego: Juego) => (juego.fin ? new Date(juego.fin).getTime() : Infinity);

// Solo los que no han vencido; primero el que vence antes, sin fecha al final
export function vigentes(juegos: Juego[], ahora: number): Juego[] {
  return juegos.filter((j) => final(j) > ahora).sort((a, b) => final(a) - final(b) || 0);
}

export function desglose(juego: Juego, ahora: number) {
  const s = Math.max(0, Math.floor((final(juego) - ahora) / 1000));
  return {
    dias: Math.floor(s / 86400),
    horas: Math.floor(s / 3600) % 24,
    minutos: Math.floor(s / 60) % 60,
    segundos: s % 60,
  };
}

export function textoRestante(juego: Juego, ahora: number): string {
  if (!juego.fin) return juego.estadoFin === "desconocida" ? "Fecha por confirmar" : "Sin fecha límite";
  const { dias, horas, minutos } = desglose(juego, ahora);
  if (dias > 0) return `Quedan ${dias} d ${horas} h`;
  return horas > 0 ? `Quedan ${horas} h ${minutos} min` : `Quedan ${minutos} min`;
}

export function venceEnPoco(juego: Juego, ahora: number): boolean {
  return final(juego) - ahora < 48 * HORA;
}

// Porcentaje de la barra, entre 2 y 100
export function anchoBarra(juego: Juego, ahora: number): number {
  return Math.min(100, Math.max(2, ((final(juego) - ahora) / ESCALA_BARRA) * 100));
}
