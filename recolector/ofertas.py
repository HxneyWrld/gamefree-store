"""Ofertas de Steam, GOG y Epic, tomadas solo de CheapShark (https://apidocs.cheapshark.com).

Se hace una consulta por tienda y no se guarda historial: cada vez se reemplaza todo.
Si una tienda falla, sus ofertas desaparecen en vez de quedarse viejas.
"""

import http.client
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from obtener import USER_AGENT
from transformar import formatear, limpiar_texto

API = "https://www.cheapshark.com/api/1.0/deals"
# CheapShark pide enviar a la oferta por su redirección
REDIRECCION = "https://www.cheapshark.com/redirect?dealID="
TIENDAS = {"Steam": 1, "GOG": 7, "Epic": 25}
MAXIMO = 20  # por tienda
DESCUENTO_MINIMO = 70
VALORACION_MINIMA = 80  # % de reseñas positivas en Steam
RESENAS_MINIMAS = 500
PAUSA_SEGUNDOS = 3
OCULTOS = Path(__file__).parent / "ocultar.txt"

# Complementos y contenido para adultos que se reconocen por el nombre. No lo detecta todo.
EXCLUIR = re.compile(
    r"\b(soundtrack|ost|dlc|season pass|expansion pass|art ?book|sfx|wallpapers?|"
    r"(voice|costume|skin|content|booster|weapon|starter|cosmetic|upgrade|supporter) pack|"
    r"hentai|sex|sexy|porn|nsfw|adult only|erotic|nudes?|nudity|lewd|ecchi|waifu)\b",
    re.IGNORECASE,
)


def leer_ocultos(archivo=OCULTOS):
    """Títulos que se ocultan a mano, uno por línea. Las líneas con # son comentarios."""
    if not archivo.exists():
        return set()
    lineas = (linea.strip() for linea in archivo.read_text(encoding="utf-8-sig").splitlines())
    return {linea.casefold() for linea in lineas if linea and not linea.startswith("#")}


def transformar_oferta(cruda, tienda, recolectado_en, ocultos=frozenset()):
    """Devuelve la oferta limpia, o None si no cumple las condiciones."""
    try:
        identificador = cruda["dealID"]
        titulo = limpiar_texto(cruda["title"])[:200]
        precio = round(float(cruda["salePrice"]), 2)
        normal = round(float(cruda["normalPrice"]), 2)
        descuento = float(cruda["savings"])
        valoracion = int(cruda["steamRatingPercent"])
        resenas = int(cruda["steamRatingCount"])
        imagen = cruda.get("thumb")
    except (KeyError, TypeError, ValueError):
        return None
    # El dealID ya viene codificado para ir en una dirección
    if not isinstance(identificador, str) or not re.fullmatch(r"[A-Za-z0-9%=+/_-]{1,200}", identificador):
        return None
    if (not titulo or EXCLUIR.search(titulo) or titulo.casefold() in ocultos
            or not 0 < precio < normal < 100_000  # gratis no es una oferta: va en la portada
            or not DESCUENTO_MINIMO <= descuento < 100
            or valoracion < VALORACION_MINIMA or resenas < RESENAS_MINIMAS):
        return None
    return {
        "id": identificador,
        "tienda": tienda,
        "titulo": titulo,
        "precio": precio,
        "precio_normal": normal,
        "descuento": int(descuento),  # hacia abajo: nunca se promete más de lo que hay
        "url_imagen": imagen if isinstance(imagen, str) and imagen.startswith("https://") else None,
        "enlace": REDIRECCION + identificador,
        "recolectado_en": recolectado_en,
    }


def elegir(crudas, tienda, recolectado_en, ocultos=frozenset()):
    """Las primeras que cumplen, en el orden de CheapShark, sin títulos repetidos."""
    elegidas = {}
    for cruda in crudas:
        oferta = transformar_oferta(cruda, tienda, recolectado_en, ocultos)
        if oferta:
            elegidas.setdefault(oferta["titulo"].casefold(), oferta)
        if len(elegidas) == MAXIMO:
            break
    return list(elegidas.values())


def descargar_tienda(numero, abrir=urllib.request.urlopen):
    consulta = urllib.parse.urlencode({
        "storeID": numero, "onSale": 1, "pageSize": 60,
        "steamRating": VALORACION_MINIMA, "sortBy": "DealRating",
    })
    peticion = urllib.request.Request(f"{API}?{consulta}", headers={"User-Agent": USER_AGENT})
    with abrir(peticion, timeout=30) as respuesta:
        datos = json.loads(respuesta.read())
    if not isinstance(datos, list):
        raise ValueError("formato inesperado")
    return datos


def recoger(ahora=None, ocultos=frozenset(), descargar=descargar_tienda, esperar=time.sleep):
    """Devuelve (ofertas, fallos). Nunca lanza un error."""
    recolectado_en = formatear(ahora or datetime.now(timezone.utc))
    ofertas, fallos = [], []
    for posicion, (tienda, numero) in enumerate(TIENDAS.items()):
        if posicion:
            esperar(PAUSA_SEGUNDOS)
        try:
            elegidas = elegir(descargar(numero), tienda, recolectado_en, ocultos)
            if not elegidas:
                raise ValueError("ninguna oferta cumple las condiciones")
            ofertas += elegidas
        except urllib.error.HTTPError as error:
            fallos.append(f"{tienda}: CheapShark respondió {error.code}")
            if error.code == 429:  # demasiadas consultas: insistir puede acabar en bloqueo
                break
        except (OSError, http.client.HTTPException, ValueError) as error:
            fallos.append(f"{tienda}: {type(error).__name__}: {error}")
    return ofertas, fallos
