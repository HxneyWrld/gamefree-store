import type { Juego } from "@/lib/juegos";
import { desglose } from "@/lib/tiempo";

export default function CuentaRegresiva({ juego, ahora }: { juego: Juego; ahora: number }) {
  const { dias, horas, minutos, segundos } = desglose(juego, ahora);
  const casillas = [
    ["días", dias],
    ["horas", horas],
    ["min", minutos],
    // con una fecha aproximada, los segundos darían una precisión que no existe
    ...(juego.finVerificado ? [["seg", segundos] as const] : []),
  ] as const;

  return (
    <>
      {!juego.finVerificado && <p className="aprox">Fecha aproximada: reclámalo cuanto antes.</p>}
      <div className="reloj" role="timer">
        {casillas.map(([nombre, valor]) => (
          <div key={nombre}>
            <b>{String(valor).padStart(2, "0")}</b>
            <small>{nombre}</small>
          </div>
        ))}
      </div>
    </>
  );
}
