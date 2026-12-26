type Propiedades = { nombre: string; reclamado: boolean; alPulsar: () => void };

export default function BotonReclamado({ nombre, reclamado, alPulsar }: Propiedades) {
  return (
    <button
      type="button"
      className="reclamar"
      aria-pressed={reclamado}
      aria-label={`${reclamado ? "Deshacer: ya reclamé" : "Ya lo reclamé:"} ${nombre}`}
      onClick={alPulsar}
    >
      {reclamado ? (
        <>
          <span className="visto">✓</span> Reclamado · Deshacer
        </>
      ) : (
        "Ya lo reclamé"
      )}
    </button>
  );
}
