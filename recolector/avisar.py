"""Avisa en el canal de Telegram los juegos nuevos, sin repetir ninguno.

Cada aviso se aparta en la base (avisado_en) ANTES de enviarlo. La marca solo se quita
si es seguro que el mensaje no salió. Ante la duda se queda: mejor perder uno que repetirlo.
"""

import http.client
import json
import os
import re
import socket
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

from obtener import USER_AGENT
from subir import ARCHIVO_ENV, leer_env

VARIABLES = ("TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID")
SITIO = "https://gamefree.store"
# Los indies no se avisan, tampoco la primera vez que entran
TIENDAS_CON_AVISO = "in.(Steam,Epic,GOG)"
PAUSA_SEGUNDOS = 3  # Telegram admite unos 20 mensajes por minuto en un canal
# Colombia va 5 horas detrás de UTC todo el año (no cambia de horario)
COLOMBIA = timezone(timedelta(hours=-5))
MESES = ("enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
         "agosto", "septiembre", "octubre", "noviembre", "diciembre")


class ErrorAviso(Exception):
    """Los mensajes de este error nunca incluyen el token."""


def leer_telegram(archivo=ARCHIVO_ENV, entorno=os.environ):
    """Devuelve (token, canal), o None si no hay ninguno de los dos."""
    valores = leer_env(archivo)
    token, canal = ((entorno.get(v) or valores.get(v, "")).strip() for v in VARIABLES)
    if not token and not canal:
        return None
    if not token or not canal:
        raise ErrorAviso(f"Falta una de las variables {' y '.join(VARIABLES)}")
    # El token va dentro de la dirección: se comprueba antes para que no salga en un error
    if not re.fullmatch(r"\d+:[A-Za-z0-9_-]+", token):
        raise ErrorAviso("TELEGRAM_BOT_TOKEN no tiene el formato de un token de bot")
    return token, canal


def redactar(juego):
    fin = juego.get("fin")
    if fin:
        f = datetime.fromisoformat(fin).astimezone(COLOMBIA)
        dia = f"{f.day} de {MESES[f.month - 1]}"
        if juego.get("fin_verificada"):
            plazo = f"Hasta el {dia}, {f:%H:%M} (hora de Colombia)"
        else:
            plazo = f"Termina alrededor del {dia} (fecha aproximada): reclámalo cuanto antes"
    elif juego.get("estado_fin") == "desconocida":
        plazo = "Fecha por confirmar"
    else:
        plazo = "Sin fecha límite"
    movil = " (solo móvil)" if juego.get("solo_movil") else ""
    # La primera dirección es la que Telegram usa para la vista previa
    return (f"🎮 Gratis en {juego['tienda']}: {juego['nombre']}{movil}\n"
            f"{plazo}\n\n"
            f"{SITIO}/juego/{juego['id']}")


def _base(url, clave, abrir, metodo, consulta, cuerpo=None):
    """Una petición a la tabla juegos; devuelve las filas."""
    peticion = urllib.request.Request(
        f"{url}/rest/v1/juegos?{urllib.parse.urlencode(consulta)}",
        data=None if cuerpo is None else json.dumps(cuerpo).encode("utf-8"),
        headers={"apikey": clave, "Content-Type": "application/json",
                 "Prefer": "return=representation", "User-Agent": USER_AGENT},
        method=metodo,
    )
    try:
        with abrir(peticion, timeout=30) as respuesta:
            return json.loads(respuesta.read())
    except (OSError, http.client.HTTPException, ValueError) as error:
        codigo = getattr(error, "code", type(error).__name__)
        raise ErrorAviso(f"No se pudo consultar Supabase ({codigo})") from None


def _enviar(token, canal, texto, abrir):
    """Envía un mensaje. Si falla, devuelve (motivo, no_salio, parar)."""
    peticion = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendMessage",
        data=json.dumps({"chat_id": canal, "text": texto}).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": USER_AGENT},
        method="POST",
    )
    try:
        with abrir(peticion, timeout=30) as respuesta:
            respuesta.read()
        return None
    except urllib.error.HTTPError as error:
        try:
            detalle = str(json.loads(error.read())["description"])[:200]
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            detalle = "sin detalle"
        rechazado = error.code < 500  # un 4xx es un rechazo claro; un 5xx deja la duda
        return f"Telegram respondió {error.code}: {detalle}", rechazado, error.code not in (400, 500)
    except (OSError, http.client.HTTPException) as error:
        # Solo si no hubo conexión es seguro que no salió
        causa = getattr(error, "reason", None)
        sin_conexion = isinstance(causa, (socket.gaierror, ConnectionRefusedError))
        return f"No hubo respuesta de Telegram ({type(error).__name__})", sin_conexion, True


def avisar(url, clave, token, canal, abrir=urllib.request.urlopen, esperar=time.sleep):
    """Envía los avisos pendientes de juegos vigentes. Devuelve cuántos envió."""
    ahora = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    pendientes = _base(url, clave, abrir, "GET", {
        "select": "id,nombre,tienda,solo_movil,fin,estado_fin,fin_verificada",
        "avisado_en": "is.null",
        "tienda": TIENDAS_CON_AVISO,
        "retirado_en": "is.null",
        "or": f"(fin.is.null,fin.gt.{ahora})",
        "order": "id",
    })
    enviados, fallos = 0, []
    for juego in pendientes:
        fila = {"id": f"eq.{juego['id']}"}
        # Apartar: solo cambia la fila si nadie la había marcado
        if not _base(url, clave, abrir, "PATCH", {**fila, "avisado_en": "is.null"}, {"avisado_en": ahora}):
            continue
        if enviados or fallos:
            esperar(PAUSA_SEGUNDOS)
        error = _enviar(token, canal, redactar(juego), abrir)
        if not error:
            enviados += 1
            continue
        motivo, no_salio, parar = error
        fallos.append(f"juego {juego['id']}: {motivo}")
        if no_salio:
            _base(url, clave, abrir, "PATCH", fila, {"avisado_en": None})
        if parar:
            break
    if fallos:
        raise ErrorAviso(f"Enviados {enviados} de {len(pendientes)}. " + "; ".join(fallos))
    return enviados
