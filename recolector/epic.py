"""Confirma con Epic la fecha de fin de sus juegos gratis.

GamerPower redondea las fechas (suelen acabar a las 23:59). Solo se cambia una cuando
el juego coincide sin duda; si no, queda marcada como no confirmada.
La dirección es pública pero Epic no la documenta: puede cambiar sin aviso.
"""

import json
import unicodedata
import urllib.request
from datetime import datetime

from obtener import USER_AGENT
from transformar import formatear

URL = ("https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions"
       "?locale=en-US&country=CO&allowCountries=CO")


def descargar_promociones(abrir=urllib.request.urlopen):
    peticion = urllib.request.Request(URL, headers={"User-Agent": USER_AGENT})
    with abrir(peticion, timeout=30) as respuesta:
        datos = json.loads(respuesta.read())
    return datos["data"]["Catalog"]["searchStore"]["elements"]


def normalizar(nombre):
    """Iguala mayúsculas, espacios, apóstrofos y símbolos de marca. Nada más."""
    sin_marcas = nombre.translate({ord(c): None for c in "™®©"}).replace("’", "'")
    return " ".join(unicodedata.normalize("NFKC", sin_marcas).casefold().split())


def fin_de_regalo(elemento, ahora):
    """Cuándo termina la promoción gratis que está activa ahora, o None."""
    finales = []
    for grupo in (elemento.get("promotions") or {}).get("promotionalOffers") or []:
        for oferta in grupo.get("promotionalOffers") or []:
            try:
                inicio = datetime.fromisoformat(oferta["startDate"])
                fin = datetime.fromisoformat(oferta["endDate"])
                # En Epic es el porcentaje que se paga: 0 = gratis
                gratis = oferta["discountSetting"]["discountPercentage"] == 0
                if gratis and inicio <= ahora < fin:
                    finales.append(fin)
            except (KeyError, TypeError, ValueError):
                continue  # oferta incompleta: no se usa
    return finales[0] if len(finales) == 1 else None


def confirmar(juegos, elementos, ahora):
    """Marca cada juego y corrige la fecha de los que Epic confirma. Devuelve cuántos."""
    por_nombre = {}
    for elemento in elementos:
        if isinstance(elemento, dict) and isinstance(elemento.get("title"), str):
            por_nombre.setdefault(normalizar(elemento["title"]), []).append(elemento)

    confirmados = 0
    for juego in juegos:
        juego["fin_verificada"] = False
        # Los regalos de móvil son ofertas aparte: el mismo nombre no basta
        if juego["tienda"] != "Epic" or juego["solo_movil"]:
            continue
        iguales = por_nombre.get(normalizar(juego["nombre"]), [])
        fin = fin_de_regalo(iguales[0], ahora) if len(iguales) == 1 else None
        if fin:
            juego.update(fin=formatear(fin), estado_fin="con_fecha", fin_original=None, fin_verificada=True)
            confirmados += 1
    return confirmados
