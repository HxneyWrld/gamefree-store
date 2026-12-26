"use client";

// La fecha límite en la hora de quien visita; en el servidor no se conoce y se muestra en UTC
import { useAhora } from "@/lib/reloj";

const local = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

export default function Plazo({ fin, enUtc }: { fin: string; enUtc: string }) {
  const ahora = useAhora();
  return <>{ahora ? `Hasta el ${local.format(new Date(fin))} (tu hora)` : enUtc}</>;
}