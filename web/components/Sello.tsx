import { TEXTO_SELLO, type Sello as Tipo } from "@/lib/pasos";

// Si no hay certeza (null) no se muestra nada
export default function Sello({ sello }: { sello: Tipo | null }) {
  return sello ? <span className="sello">{TEXTO_SELLO[sello]}</span> : null;
}
