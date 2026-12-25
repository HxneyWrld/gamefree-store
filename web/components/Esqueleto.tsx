// Siluetas grises mientras llega la lista
export default function Esqueleto() {
  return (
    <div aria-busy="true">
      <p className="solo-lector" role="status">
        Cargando juegos…
      </p>
      <div className="rejilla esqueleto" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="silueta imagen" />
            <div className="silueta renglon" />
            <div className="silueta renglon corto" />
          </div>
        ))}
      </div>
    </div>
  );
}
