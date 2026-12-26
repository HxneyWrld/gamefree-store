// Marca pequeña sobre la portada; el botón con texto queda para el destacado y la ficha
type Propiedades = { nombre: string; reclamado: boolean; alPulsar: () => void };

export default function MarcaReclamado({ nombre, reclamado, alPulsar }: Propiedades) {
  const accion = reclamado ? "Deshacer: ya reclamé" : "Ya lo reclamé";

  return (
    <button
      type="button"
      className="marca"
      aria-pressed={reclamado}
      aria-label={`${accion}: ${nombre}`}
      title={accion}
      onClick={alPulsar}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
    </button>
  );
}