"""Punto de entrada: pide, limpia, revisa, sube a Supabase, guarda una copia y avisa. Uso: python main.py"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

from avisar import ErrorAviso, avisar, leer_telegram
from epic import confirmar, descargar_promociones
from itch import TIENDA as INDIE, revisar as revisar_indies
from obtener import ErrorRecoleccion, descargar
from ofertas import leer_ocultos, recoger as recoger_ofertas
from subir import leer_config, leer_paginas, subir
from transformar import transformar

SALIDA = Path(__file__).parent / "salida" / "juegos.json"
SALIDA_OFERTAS = SALIDA.with_name("ofertas.json")


def guardar(juegos, salida):
    """Escribe primero en un archivo temporal y luego lo cambia de una vez."""
    salida.parent.mkdir(parents=True, exist_ok=True)
    temporal = salida.with_suffix(".tmp")
    temporal.write_text(json.dumps(juegos, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(temporal, salida)


def confirmar_fechas(juegos):
    total = confirmar(juegos, descargar_promociones(), datetime.now(timezone.utc))
    print(f"Fechas confirmadas con Epic: {total}")


def ejecutar(descargar=descargar, salida=SALIDA, enviar=None, anunciar=None, verificar=None, revisar=None):
    """Devuelve 0 si todo salió bien y 1 si algo falló. Si no guarda, el archivo anterior queda igual."""
    try:
        crudos = descargar()
        juegos = transformar(crudos, datetime.now(timezone.utc))
        # Los indies solos no bastan: se marcarían como retirados todos los de las otras tiendas
        if all(juego["tienda"] == INDIE for juego in juegos):
            raise ErrorRecoleccion("No llegó ningún juego de Steam, Epic ni GOG")
        if verificar:
            juegos = verificar_sin_riesgo(verificar, juegos)
        if revisar:
            juegos = revisar(juegos)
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


def verificar_sin_riesgo(verificar, juegos):
    """Trabaja sobre una copia: si algo falla, los juegos siguen como llegaron, sin confirmar."""
    copia = [{**juego, "fin_verificada": False} for juego in juegos]
    try:
        verificar(copia)
        return copia
    except Exception as error:
        print(f"AVISO: no se confirmaron las fechas con Epic ({type(error).__name__})", file=sys.stderr)
        return [{**juego, "fin_verificada": False} for juego in juegos]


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


def actualizar_ofertas(config=None, recoger=recoger_ofertas, subir=subir, salida=SALIDA_OFERTAS):
    """Aparte de los juegos gratis: un fallo aquí no los toca. Devuelve 0 o 1."""
    try:
        ofertas, fallos = recoger(ocultos=leer_ocultos())
        # Se reemplaza aunque venga vacía: mejor sin ofertas que con ofertas viejas
        if config:
            subir(ofertas, *config, funcion="reemplazar_ofertas")
        guardar(ofertas, salida)
    except Exception as error:
        print(f"ERROR en las ofertas (los juegos no se tocan): {error}", file=sys.stderr)
        return 1
    print(f"Ofertas guardadas: {len(ofertas)}")
    for fallo in fallos:
        print(f"ERROR en las ofertas: {fallo}", file=sys.stderr)
    return 1 if fallos else 0


def principal():
    try:
        config = leer_config()
    except (ErrorRecoleccion, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1
    if not config:
        print("Sin claves de Supabase: solo se guarda el archivo local.")
        gratis = ejecutar(verificar=confirmar_fechas, revisar=revisar_itch())
    else:
        gratis = ejecutar(enviar=lambda juegos: subir(juegos, *config), anunciar=preparar_avisos(config),
                          verificar=confirmar_fechas, revisar=revisar_itch(config))
    # Se actualizan aunque lo anterior haya fallado
    ofertas = actualizar_ofertas(config)
    return max(gratis, ofertas)


def revisar_itch(config=None):
    def revisar(juegos):
        conocidas = leer_paginas(*config) if config else {}
        return revisar_indies(juegos, datetime.now(timezone.utc), conocidas)

    return revisar


if __name__ == "__main__":
    sys.exit(principal())
