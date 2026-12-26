"""Envía los juegos a Supabase. Las claves salen del entorno o de recolector/.env."""

import http.client
import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

from obtener import ESPERA_SEGUNDOS, INTENTOS, USER_AGENT, ErrorRecoleccion

ARCHIVO_ENV = Path(__file__).parent / ".env"
VARIABLES = ("SUPABASE_URL", "SUPABASE_SECRET_KEY")


def leer_env(archivo):
    """Lee las líneas NOMBRE=valor de un .env. Si no existe, devuelve un diccionario vacío."""
    valores = {}
    if archivo.exists():
        # utf-8-sig: el Bloc de notas puede añadir una marca invisible al principio
        for linea in archivo.read_text(encoding="utf-8-sig").splitlines():
            nombre, separador, valor = linea.partition("=")
            if separador and not nombre.strip().startswith("#"):
                valores[nombre.strip()] = valor.strip().strip("\"'")
    return valores


def leer_config(archivo=ARCHIVO_ENV, entorno=os.environ):
    """Devuelve (url, clave), o None si no hay ninguna de las dos configurada."""
    valores = leer_env(archivo)
    # strip: un salto de línea pegado con la clave haría fallar la petición mostrándola en el error
    url, clave = ((entorno.get(v) or valores.get(v, "")).strip() for v in VARIABLES)

    if not url and not clave:
        return None
    if not url or not clave:
        raise ErrorRecoleccion(f"Falta una de las variables {' y '.join(VARIABLES)}")
    # La clave solo viaja cifrada (http solo para pruebas en el propio computador)
    if not url.startswith(("https://", "http://127.0.0.1:")):
        raise ErrorRecoleccion("SUPABASE_URL debe empezar por https://")
    return url.rstrip("/"), clave


def subir(juegos, url, clave, abrir=urllib.request.urlopen, esperar=time.sleep):
    """Llama a la función guardar_juegos. Repetirlo es seguro: actualiza por id."""
    peticion = urllib.request.Request(
        f"{url}/rest/v1/rpc/guardar_juegos",
        data=json.dumps({"lista": juegos}).encode("utf-8"),
        headers={"apikey": clave, "Content-Type": "application/json", "User-Agent": USER_AGENT},
        method="POST",
    )
    for intento in range(1, INTENTOS + 1):
        try:
            with abrir(peticion, timeout=30) as respuesta:
                respuesta.read()
            return
        except urllib.error.HTTPError as error:
            detalle = error.read().decode("utf-8", "replace")[:300] if error.fp else ""
            if error.code < 500 and error.code != 429:
                raise ErrorRecoleccion(f"Supabase respondió {error.code}: {detalle}") from error
            fallo = error
        except (OSError, http.client.HTTPException) as error:
            fallo = error
        if intento < INTENTOS:
            esperar(ESPERA_SEGUNDOS)
    raise ErrorRecoleccion(f"No se pudo guardar en Supabase: {fallo}")


def leer_paginas(url, clave, abrir=urllib.request.urlopen):
    """{id: página de la tienda} ya guardadas. Si falla, {}: solo se vuelven a buscar."""
    peticion = urllib.request.Request(
        f"{url}/rest/v1/juegos?select=id,url_tienda&url_tienda=not.is.null",
        headers={"apikey": clave, "User-Agent": USER_AGENT},
    )
    try:
        with abrir(peticion, timeout=30) as respuesta:
            return {fila["id"]: fila["url_tienda"] for fila in json.loads(respuesta.read())}
    except (OSError, http.client.HTTPException, ValueError, KeyError, TypeError):
        return {}
