"use client";

// Nota de privacidad del pie, con el botón para cambiar la elección
import { reabrirAviso, useEleccion } from "@/lib/consentimiento";
import { GA_ID } from "@/lib/sitio";

export default function Privacidad() {
  const eleccion = useEleccion();
  if (!GA_ID) return null;

  return (
    <p className="privacidad">
      <small>
        Privacidad: solo si aceptas, Google Analytics usa cookies para contar visitas y clics. No le enviamos tu
        nombre, tu correo ni lo que buscas.
        {eleccion === "si" && " Ahora: aceptado."}
        {eleccion === "no" && " Ahora: rechazado."}
      </small>
      <button id="cambiar-privacidad" type="button" onClick={reabrirAviso}>
        Cambiar preferencia de cookies
      </button>
    </p>
  );
}
