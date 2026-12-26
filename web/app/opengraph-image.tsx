// Imagen que se ve al compartir la portada. Solo usa la marca propia, ninguna portada ajena.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "gamefree: juegos de pago gratis por tiempo limitado";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Imagen() {
  const simbolo = await readFile(join(process.cwd(), "public/simbolo.svg"), "base64");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#101113",
          color: "#f2f3f0",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/svg+xml;base64,${simbolo}`} width={160} height={160} alt="" />
        <div style={{ display: "flex", fontSize: 120, marginTop: 24 }}>
          game<span style={{ color: "#c6f432" }}>free</span>
        </div>
        <div style={{ fontSize: 40, marginTop: 8 }}>Juegos de pago gratis por tiempo limitado</div>
      </div>
    ),
    size,
  );
}
