"""Limpia los datos de GamerPower. No usa la red ni el disco, por eso es fácil de probar."""

import re
from datetime import datetime, timezone

PREFIJO_SEGURO = "https://www.gamerpower.com/"
# Nombre de la plataforma en GamerPower -> tienda en GameFree
TIENDAS = {"Epic Games Store": "Epic", "Steam": "Steam", "GOG": "GOG"}
ETIQUETAS_TITULO = re.compile(
    r"\s*\((?:epic games|epic games store|epic|steam|gog|mobile|android|ios|pc)\)\s*$",
    re.IGNORECASE,
)


def limpiar_nombre(titulo):
    """'Dwarven Realms (Steam) Key Giveaway' -> 'Dwarven Realms'"""
    nombre = re.sub(r"\s*(?:key\s+)?giveaway\s*$", "", titulo.strip(), flags=re.IGNORECASE)
    while ETIQUETAS_TITULO.search(nombre):
        nombre = ETIQUETAS_TITULO.sub("", nombre)
    return nombre.strip()


def convertir_precio(texto):
    """'$59.99' -> 59.99. Cualquier otra cosa -> None."""
    if not isinstance(texto, str):
        return None
    coincidencia = re.fullmatch(r"\$(\d{1,3}(?:,\d{3})*|\d+)(\.\d{1,2})?", texto.strip())
    if not coincidencia:
        return None
    return float(coincidencia[1].replace(",", "") + (coincidencia[2] or ""))


def convertir_fecha(texto):
    """'2026-12-26 23:59:00' -> '2026-12-26T23:59:00Z'. Vacía o rara -> None.

    GamerPower no indica la zona horaria: se supone UTC.
    """
    if not isinstance(texto, str):
        return None
    try:
        fecha = datetime.strptime(texto.strip(), "%Y-%m-%d %H:%M:%S")
    except ValueError:
        return None
    return formatear(fecha.replace(tzinfo=timezone.utc))


def formatear(fecha):
    return fecha.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def enlace_seguro(url):
    return url if isinstance(url, str) and url.startswith(PREFIJO_SEGURO) else None


def transformar_juego(crudo, recolectado_en):
    """Devuelve el juego limpio, o None si no es de nuestras tiendas o no se puede mostrar."""
    if not isinstance(crudo, dict) or crudo.get("status", "Active") != "Active":
        return None

    plataformas = crudo.get("platforms")
    if not isinstance(plataformas, str):
        return None
    plataformas = [p.strip() for p in plataformas.split(",")]
    tienda = next((corta for larga, corta in TIENDAS.items() if larga in plataformas), None)

    identificador = crudo.get("id")
    titulo = crudo.get("title")
    enlace = enlace_seguro(crudo.get("open_giveaway_url"))
    # Sin tienda, id, nombre o enlace no hay nada que mostrar
    if not tienda or type(identificador) is not int or not isinstance(titulo, str) or not enlace:
        return None
    nombre = limpiar_nombre(titulo)
    if not nombre:
        return None

    return {
        "id": identificador,
        "nombre": nombre,
        "tienda": tienda,
        "solo_movil": "PC" not in plataformas and bool({"Android", "iOS"} & set(plataformas)),
        "precio_anterior": convertir_precio(crudo.get("worth")),
        "inicio": convertir_fecha(crudo.get("published_date")),
        "fin": convertir_fecha(crudo.get("end_date")),
        "url_imagen": enlace_seguro(crudo.get("image")),
        "enlace": enlace,
        "recolectado_en": recolectado_en,
    }


def transformar(crudos, ahora):
    """Limpia toda la lista, sin repetir juegos."""
    recolectado_en = formatear(ahora)
    juegos = {}
    for crudo in crudos:
        juego = transformar_juego(crudo, recolectado_en)
        if juego:
            juegos[juego["id"]] = juego
    return list(juegos.values())
