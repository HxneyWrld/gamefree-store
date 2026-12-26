import type { Juego } from "./juegos";

const HORA = 3600 * 1000;
const enColombia = { timeZone: "America/Bogota" };
const diaColombia = new Intl.DateTimeFormat("es-CO", { ...enColombia, day: "numeric", month: "long" });
const horaColombia = new Intl.DateTimeFormat("es-CO", { ...enColombia, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const ESCALA_RELOJ = 14 * 24 * HORA; // reloj lleno = 14 días o más, igual para todos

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
  // Sin confirmar con la tienda se dice "Aprox." en vez de "Quedan"
  const antes = juego.finVerificado ? "Quedan" : "Aprox.";
  if (dias > 0) return `${antes} ${dias} d ${horas} h`;
  return horas > 0 ? `${antes} ${horas} h ${minutos} min` : `${antes} ${minutos} min`;
}

export function venceEnPoco(juego: Juego, ahora: number): boolean {
  return final(juego) - ahora < 48 * HORA;
}

// Porcentaje del tiempo que queda, entre 2 y 100
export function porcentajeRestante(juego: Juego, ahora: number): number {
  return Math.min(100, Math.max(2, ((final(juego) - ahora) / ESCALA_RELOJ) * 100));
}

export const diaEnColombia = (iso: string) => diaColombia.format(new Date(iso));

// Sin el año, una fecha de dentro de doce meses parecería de esta semana
export const esLejana = (iso: string, ahora = Date.now()) => Date.parse(iso) - ahora > 300 * 24 * HORA;

// "26 de diciembre, 18:59": igual que en el aviso de Telegram
export function fechaColombia(iso: string, ahora = Date.now()): string {
  const fecha = new Date(iso);
  const anio = esLejana(iso, ahora) ? ` de ${fecha.toLocaleDateString("es-CO", { ...enColombia, year: "numeric" })}` : "";
  return `${diaColombia.format(fecha)}${anio}, ${horaColombia.format(fecha)}`;
}

// Granos que quedan arriba en el reloj de arena, con la misma escala de 14 días
export const GRANOS = 9;
export function granosArriba(juego: Juego, ahora: number): number {
  return Math.max(1, Math.round((porcentajeRestante(juego, ahora) / 100) * GRANOS));
}
