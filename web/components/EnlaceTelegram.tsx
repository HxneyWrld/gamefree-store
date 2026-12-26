// Enlace al canal de avisos. Si no hay canal configurado, no se muestra nada.
import { CANAL_TELEGRAM } from "@/lib/sitio";

// lugar: desde dónde se pulsó, para la analítica
type Propiedades = { lugar: "menu" | "portada" | "ficha"; className?: string; children: React.ReactNode };

export default function EnlaceTelegram({ lugar, className, children }: Propiedades) {
  if (!CANAL_TELEGRAM) return null;

  return (
    <a
      className={className}
      href={CANAL_TELEGRAM}
      target="_blank"
      rel="noopener"
      data-evento="unirme_al_canal"
      data-lugar={lugar}
    >
      {/* avión de papel de Telegram */}
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
        <path d="M21.9 4.3 18.7 19.4c-.2 1.1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.5-.6-.2L6.2 13.1l-4.8-1.5c-1-.3-1.1-1 .2-1.5L20.5 2.8c.9-.3 1.7.2 1.4 1.5z" />
      </svg>
      {children}
    </a>
  );
}
