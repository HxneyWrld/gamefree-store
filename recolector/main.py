"""Punto de entrada: pide, limpia y guarda. Uso: python main.py"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from obtener import ErrorRecoleccion, descargar
from transformar import transformar

SALIDA = Path(__file__).parent / "salida" / "juegos.json"


def guardar(juegos, salida):
    """Escribe primero en un archivo temporal y luego lo cambia de una vez."""
    salida.parent.mkdir(parents=True, exist_ok=True)
    temporal = salida.with_suffix(".tmp")
    temporal.write_text(json.dumps(juegos, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temporal, salida)


def ejecutar(descargar=descargar, salida=SALIDA):
    """Devuelve 0 si guardó y 1 si falló. Si falla, el archivo anterior queda igual."""
    try:
        crudos = descargar()
        juegos = transformar(crudos, datetime.now(timezone.utc))
        if not juegos:
            raise ErrorRecoleccion("No llegó ningún juego de Steam, Epic ni GOG")
        guardar(juegos, salida)
    except (ErrorRecoleccion, OSError) as error:
        print(f"ERROR: {error}. No se cambió {salida.name}.", file=sys.stderr)
        return 1
    print(f"Recibidos: {len(crudos)}. Guardados: {len(juegos)} en {salida}")
    return 0


if __name__ == "__main__":
    sys.exit(ejecutar())
