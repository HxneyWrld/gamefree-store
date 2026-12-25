type Propiedades = {
  titulo: string;
  mensaje: string;
  boton?: string;
  alPulsar?: () => void;
};

export default function Aviso({ titulo, mensaje, boton, alPulsar }: Propiedades) {
  return (
    <div className="aviso">
      <h3>{titulo}</h3>
      <p>{mensaje}</p>
      {boton && (
        <button type="button" className="boton" onClick={alPulsar}>
          {boton}
        </button>
      )}
    </div>
  );
}
