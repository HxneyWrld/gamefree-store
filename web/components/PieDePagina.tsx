import { usaDatosDeEjemplo } from "@/lib/juegos";

export default function PieDePagina() {
  return (
    <footer>
      <div className="ancho">
        <p>
          Datos e imágenes:{" "}
          <a href="https://www.gamerpower.com/" target="_blank" rel="noopener">
            GamerPower.com
          </a>
          . Las marcas y portadas son de sus dueños.
        </p>
        {usaDatosDeEjemplo() && (
          <p>Datos de ejemplo guardados el 25/12/2026; la disponibilidad puede haber cambiado.</p>
        )}
      </div>
    </footer>
  );
}
