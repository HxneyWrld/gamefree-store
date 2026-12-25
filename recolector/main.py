"""Punto de entrada: pide, limpia, sube a Supabase y guarda una copia. Uso: python main.py"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from obtener import ErrorRecoleccion, descargar
from subir import leer_config, subir
from transformar import transformar

SALIDA = Path(__file__).parent / "salida" / "juegos.json"


def guardar(juegos, salida):
    """Escribe primero en un archivo temporal y luego lo cambia de una vez."""
    salida.parent.mkdir(parents=True, exist_ok=True)
    temporal = salida.with_suffix(".tmp")
    temporal.write_text(json.dumps(juegos, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temporal, salida)


def ejecutar(descargar=descargar, salida=SALIDA, enviar=None):
    """Devuelve 0 si guardó y 1 si falló. Si falla, el archivo anterior queda igual."""
    try:
        crudos = descargar()
        juegos = transformar(crudos, datetime.now(timezone.utc))
        if not juegos:
            raise ErrorRecoleccion("No llegó ningún juego de Steam, Epic ni GOG")
        if enviar:
            enviar(juegos)
        guardar(juegos, salida)
    except (ErrorRecoleccion, OSError) as error:
        print(f"ERROR: {error}. No se cambió {salida.name}.", file=sys.stderr)
        return 1
    destino = "Supabase y " if enviar else ""
    print(f"Recibidos: {len(crudos)}. Guardados: {len(juegos)} en {destino}{salida}")
    return 0


def principal():
    try:
        config = leer_config()
    except (ErrorRecoleccion, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    if not config:
        print("Sin claves de Supabase: solo se guarda el archivo local.")
        return ejecutar()
    return ejecutar(enviar=lambda juegos: subir(juegos, *config))


if __name__ == "__main__":
    sys.exit(principal())
