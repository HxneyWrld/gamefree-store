"""Punto de entrada: pide, limpia, sube a Supabase, guarda una copia y avisa. Uso: python main.py"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from avisar import ErrorAviso, avisar, leer_telegram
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


def ejecutar(descargar=descargar, salida=SALIDA, enviar=None, anunciar=None):
    """Devuelve 0 si todo salió bien y 1 si algo falló. Si no guarda, el archivo anterior queda igual."""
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
    if anunciar:
        # Va después de guardar: un fallo aquí no afecta a los juegos, pero sí marca la ejecución
        try:
            print(f"Avisos enviados a Telegram: {anunciar()}")
        except Exception as error:
            # De un error inesperado solo se muestra el tipo: el texto podría traer el token
            detalle = error if isinstance(error, ErrorAviso) else type(error).__name__
            print(f"ERROR en los avisos (los juegos sí se guardaron): {detalle}", file=sys.stderr)
            return 1
    return 0


def preparar_avisos(config):
    """Devuelve la función que envía los avisos, o None si Telegram no está configurado."""
    try:
        telegram = leer_telegram()
    except (ErrorAviso, OSError) as error:
        fallo = error

        def anunciar():
            raise fallo

        return anunciar
    if not telegram:
        print("Sin datos de Telegram: no se envían avisos.")
        return None
    return lambda: avisar(*config, *telegram)


def principal():
    try:
        config = leer_config()
    except (ErrorRecoleccion, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    if not config:
        print("Sin claves de Supabase: solo se guarda el archivo local.")
        return ejecutar()
    return ejecutar(enviar=lambda juegos: subir(juegos, *config), anunciar=preparar_avisos(config))


if __name__ == "__main__":
    sys.exit(principal())
