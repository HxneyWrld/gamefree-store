type Propiedades = {
  titulo: string;
  mensaje: string;
  boton?: string;
  alPulsar?: () => void;
  nivel?: "h1" | "h3"; // h1 cuando el aviso es toda la página
};

export default function Aviso({ titulo, mensaje, boton, alPulsar, nivel: Titulo = "h3" }: Propiedades) {
  return (
    <div className="aviso">
      <Titulo>{titulo}</Titulo>
      <p>{mensaje}</p>
      {boton && (
        <button type="button" className="boton" onClick={alPulsar}>
          {boton}
        </button>
      )}
    </div>
  );
}
