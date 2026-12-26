"""Comprueba en itch.io que cada juego indie siga gratis por una rebaja, y hasta cuándo.

GamerPower lista juegos de itch.io que ya no están en oferta o que siempre fueron de
precio libre. Cada página de itch.io publica un `data.json` con su rebaja. No está
documentado: puede cambiar sin aviso, y por eso un fallo nunca vacía la sección.
"""

import http.client
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

from obtener import USER_AGENT
from transformar import PREFIJO_SEGURO, formatear

TIENDA = "Itch.io"
DIAS_SIN_FECHA = 30  # sin poder confirmar, un juego sin fecha más viejo se descarta
PAUSA_SEGUNDOS = 1  # entre juego y juego, para no insistirle a itch.io
# Respuestas que dicen con claridad que ya no hay nada ahí
NO_EXISTE = (404, 410)
DESCARTAR = object()


class _NoSeguir(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def pedir(url, seguir=True):
    """Devuelve (estado, destino_de_la_redirección, cuerpo). Estado 0 = no hubo respuesta."""
    abrir = urllib.request.urlopen if seguir else urllib.request.build_opener(_NoSeguir).open
    peticion = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with abrir(peticion, timeout=20) as respuesta:
            return respuesta.status, None, respuesta.read(200_000)
    except urllib.error.HTTPError as error:
        return error.code, error.headers.get("Location"), b""
    except (OSError, http.client.HTTPException):
        return 0, None, b""


def pagina_valida(url):
    """Solo páginas https de un creador en itch.io, sin parámetros. Cualquier otra cosa -> None."""
    if not isinstance(url, str):
        return None
    partes = urllib.parse.urlsplit(url)
    host = partes.hostname or ""
    if partes.scheme != "https" or not host.endswith(".itch.io") or partes.netloc != host:
        return None
    ruta = partes.path.rstrip("/")
    return f"https://{host}{ruta}" if ruta else None


def buscar_pagina(enlace, pedir):
    """Sigue el enlace de GamerPower un solo salto: devuelve la página, DESCARTAR o None (no se sabe)."""
    if not enlace.startswith(PREFIJO_SEGURO):
        return DESCARTAR
    estado, destino, _ = pedir(enlace, seguir=False)
    if estado in (301, 302, 303, 307, 308):
        return pagina_valida(destino) or DESCARTAR
    return DESCARTAR if estado in NO_EXISTE else None


def consultar_rebaja(pagina, ahora, pedir):
    """Devuelve (True, fin o None) si está gratis por rebaja, (False, None) si no, o None (no se sabe)."""
    estado, _, cuerpo = pedir(f"{pagina}/data.json")
    if estado in NO_EXISTE:
        return False, None
    if estado != 200:
        return None
    try:
        datos = json.loads(cuerpo)
    except ValueError:
        return None
    if not isinstance(datos, dict) or "title" not in datos:
        return None  # no es la respuesta esperada
    rebaja = datos.get("sale")
    if not isinstance(rebaja, dict) or rebaja.get("rate") != 100:
        return False, None
    try:
        # itch.io entrega las fechas en UTC, sin indicarlo
        fin = datetime.strptime(rebaja["end_date"], "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
    except (KeyError, TypeError, ValueError):
        return True, None
    return (True, fin) if fin > ahora else (False, None)


def _sigue_sin_confirmar(juego, ahora):
    if juego["fin"]:
        return juego["fin"] > formatear(ahora)
    limite = formatear(ahora - timedelta(days=DIAS_SIN_FECHA))
    return bool(juego["inicio"]) and juego["inicio"] >= limite


def revisar(juegos, ahora, conocidas=None, pedir=pedir, esperar=time.sleep):
    """Devuelve la lista sin los indies que no pasan. Los demás juegos no se tocan.

    `conocidas` es {id: página de itch.io} ya guardadas, para no volver a preguntar a GamerPower.
    """
    conocidas = conocidas or {}
    resultado, descartados, sin_confirmar = [], 0, 0
    for juego in juegos:
        if juego["tienda"] != TIENDA:
            resultado.append(juego)
            continue
        esperar(PAUSA_SEGUNDOS)
        pagina = pagina_valida(conocidas.get(juego["id"])) or buscar_pagina(juego["enlace"], pedir)
        if pagina is DESCARTAR:
            descartados += 1
            continue
        rebaja = consultar_rebaja(pagina, ahora, pedir) if pagina else None
        if rebaja is None:
            if not _sigue_sin_confirmar(juego, ahora):
                descartados += 1
                continue
            sin_confirmar += 1
            resultado.append({**juego, "url_tienda": pagina, "fin_verificada": False})
            continue
        gratis, fin = rebaja
        if not gratis:
            descartados += 1
            continue
        nuevo = {**juego, "url_tienda": pagina, "fin_verificada": False}
        if fin:
            nuevo.update(fin=formatear(fin), estado_fin="con_fecha", fin_original=None, fin_verificada=True)
        resultado.append(nuevo)
    total = sum(1 for juego in resultado if juego["tienda"] == TIENDA)
    print(f"Indies: {total} gratis, {descartados} descartados, {sin_confirmar} sin confirmar con itch.io")
    return resultado
