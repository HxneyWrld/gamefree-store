import type { MetadataRoute } from "next";
import { obtenerJuegos } from "@/lib/juegos";
import { SITIO } from "@/lib/sitio";
import { vigentes } from "@/lib/tiempo";

export const revalidate = 900;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { juegos, actualizado } = await obtenerJuegos();
  const lastModified = actualizado ?? undefined;

  return [
    { url: `${SITIO}/`, lastModified },
    { url: `${SITIO}/ofertas` },
    { url: `${SITIO}/creditos` },
    ...vigentes(juegos, Date.now()).map((j) => ({ url: `${SITIO}/juego/${j.id}`, lastModified })),
  ];
}
