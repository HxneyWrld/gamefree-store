// Fechas y formatos del recordatorio. Funciones puras: reciben la hora actual.
const DIA = 24 * 3600 * 1000;
const MARGEN = 10 * 60 * 1000;
const DURACION = 30 * 60 * 1000;

export type Evento = { id: number; titulo: string; detalle: string; inicio: number; fin: number };

// Un día antes del vencimiento (dos si la fecha es aproximada); si queda menos, en 10 minutos.
// Sin fecha o vencido: null
export function cuandoRecordar(vence: string | null, ahora: number, dias = 1): number | null {
  const final = vence ? Date.parse(vence) : NaN;
  if (!(final > ahora)) return null;
  // nunca después de que venza
  return Math.min(final, Math.max(final - dias * DIA, ahora + MARGEN));
}

export function crearEvento(
  juego: { id: number; nombre: string; tienda: string; fin: string | null; finVerificado?: boolean },
  pagina: string,
  ahora: number,
): Evento | null {
  const inicio = cuandoRecordar(juego.fin, ahora, juego.finVerificado ? 1 : 2);
  if (inicio === null) return null;
  return {
    id: juego.id,
    titulo: `Reclama ${juego.nombre} gratis (${juego.tienda})`,
    detalle: juego.finVerificado
      ? `La oferta termina pronto. ${pagina}`
      : `La fecha de fin es aproximada: reclámalo cuanto antes. ${pagina}`,
    inicio,
    fin: inicio + DURACION,
  };
}

// 2026-12-26T23:59:00Z -> 20261226T235900Z
export const fechaCompacta = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");

export function enlaceGoogle(e: Evento): string {
  const parametros = new URLSearchParams({
    action: "TEMPLATE",
    text: e.titulo,
    dates: `${fechaCompacta(e.inicio)}/${fechaCompacta(e.fin)}`,
    details: e.detalle,
  });
  return `https://calendar.google.com/calendar/render?${parametros}`;
}

const escapar = (t: string) => t.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");

// El formato exige líneas de 75 bytes como máximo; la continuación empieza con un espacio
function doblar(linea: string): string {
  const codificador = new TextEncoder();
  let resultado = "";
  let bytes = 0;
  for (const letra of linea) {
    const peso = codificador.encode(letra).length;
    if (bytes + peso > 75) {
      resultado += "\r\n ";
      bytes = 1;
    }
    resultado += letra;
    bytes += peso;
  }
  return resultado;
}

export function archivoIcs(e: Evento, ahora: number): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GameFree//ES",
    "BEGIN:VEVENT",
    `UID:juego-${e.id}@gamefree.store`,
    `DTSTAMP:${fechaCompacta(ahora)}`,
    `DTSTART:${fechaCompacta(e.inicio)}`,
    `DTEND:${fechaCompacta(e.fin)}`,
    `SUMMARY:${escapar(e.titulo)}`,
    `DESCRIPTION:${escapar(e.detalle)}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapar(e.titulo)}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .map(doblar)
    .join("\r\n")
    .concat("\r\n");
}
