"""Pide a GamerPower la lista de juegos gratis. Es el único archivo que usa la red."""

import http.client
import json
import time
import urllib.error
import urllib.request

URL = "https://www.gamerpower.com/api/giveaways?type=game"
USER_AGENT = "gamefree-collector"
INTENTOS = 3  # el primero y dos reintentos
ESPERA_SEGUNDOS = 5


class ErrorRecoleccion(Exception):
    """No se pudo obtener una lista utilizable."""


def descargar(abrir=urllib.request.urlopen, esperar=time.sleep):
    """Devuelve la lista tal como llega. `abrir` y `esperar` se cambian en las pruebas."""
    peticion = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
    for intento in range(1, INTENTOS + 1):
        try:
            with abrir(peticion, timeout=30) as respuesta:
                estado = respuesta.status
                cuerpo = respuesta.read()
            # GamerPower responde 201 cuando no hay ningún juego activo
            if estado != 200:
                raise ErrorRecoleccion(f"GamerPower respondió {estado}: no hay lista")
            datos = json.loads(cuerpo)
            break
        except urllib.error.HTTPError as error:
            # Un 4xx (salvo 429, demasiadas consultas) no se arregla repitiendo
            if error.code < 500 and error.code != 429:
                raise ErrorRecoleccion(f"GamerPower respondió {error.code}") from error
            fallo = error
        except (OSError, http.client.HTTPException, ValueError) as error:
            # sin red, tiempo agotado, respuesta cortada, vacía o que no es JSON
            fallo = error
        if intento == INTENTOS:
            raise ErrorRecoleccion(f"Falló después de {INTENTOS} intentos: {fallo}") from fallo
        esperar(ESPERA_SEGUNDOS)

    if not isinstance(datos, list) or not datos:
        raise ErrorRecoleccion("La respuesta llegó vacía o con un formato inesperado")
    return datos
