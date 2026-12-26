// Archivo de calendario. Se genera en cada descarga porque depende de la hora actual
import { obtenerJuego } from "@/lib/juegos";
import { archivoIcs, crearEvento } from "@/lib/recordatorio";
import { SITIO } from "@/lib/sitio";

export async function GET(_: Request, { params }: RouteContext<"/juego/[id]/recordatorio.ics">) {
  const juego = await obtenerJuego((await params).id);
  const ahora = Date.now();
  const evento = juego && crearEvento(juego, `${SITIO}/juego/${juego.id}`, ahora);
  if (!evento) return new Response("No hay recordatorio para este juego", { status: 404 });

  return new Response(archivoIcs(evento, ahora), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="gamefree-${evento.id}.ics"`,
    },
  });
}
