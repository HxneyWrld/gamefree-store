"use client";

// La fecha límite en la hora de quien visita; en el servidor no se conoce y se muestra la de Colombia
import { useAhora } from "@/lib/reloj";
import { esLejana } from "@/lib/tiempo";

const formato: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };
const local = new Intl.DateTimeFormat("es-CO", formato);
const conAnio = new Intl.DateTimeFormat("es-CO", { ...formato, year: "numeric" });

export default function Plazo({ fin, enColombia }: { fin: string; enColombia: string }) {
  const ahora = useAhora();
  return <>{ahora ? `Hasta el ${(esLejana(fin, ahora) ? conAnio : local).format(new Date(fin))} (tu hora)` : enColombia}</>;
}