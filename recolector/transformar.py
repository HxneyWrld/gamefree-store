"""Limpia los datos de GamerPower. No usa la red ni el disco, por eso es fácil de probar."""

import re
from datetime import datetime, timezone

PREFIJO_SEGURO = "https://www.gamerpower.com/"
# Nombre de la plataforma en GamerPower -> tienda en GameFree
# El orden importa: un juego que esté en varias cuenta para la primera.
# IndieGala queda fuera a propósito: son regalos sin fecha, varios de hace meses.
TIENDAS = {"Epic Games Store": "Epic", "Steam": "Steam", "GOG": "GOG", "Itch.io": "Itch.io"}
ETIQUETAS_TITULO = re.compile(
    r"\s*\((?:epic games|epic games store|epic|steam|gog|itch\.io|itchio|mobile|android|ios|pc)\)\s*$",
    re.IGNORECASE,
)


def limpiar_texto(texto):
    """Junta los espacios y quita caracteres invisibles que la base de datos rechaza."""
    return "".join(c for c in " ".join(texto.split()) if c.isprintable())


def limpiar_parrafos(texto, maximo=2000):
    """Conserva los saltos de línea. Vacío o raro -> None."""
    if not isinstance(texto, str):
        return None
    lineas = (limpiar_texto(linea) for linea in texto.splitlines())
    return "\n".join(linea for linea in lineas if linea)[:maximo] or None


def limpiar_nombre(titulo):
    """'Dwarven Realms (Steam) Key Giveaway' -> 'Dwarven Realms'"""
    nombre = re.sub(r"\s*(?:key\s+)?giveaway\s*$", "", limpiar_texto(titulo), flags=re.IGNORECASE)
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
    precio = float(coincidencia[1].replace(",", "") + (coincidencia[2] or ""))
    return precio if precio < 1_000_000 else None  # un precio absurdo no cabe en la tabla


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
    if not 2000 <= fecha.year <= 2100:
        return None
    return formatear(fecha.replace(tzinfo=timezone.utc))


def clasificar_fin(texto):
    """Devuelve (estado_fin, fin, fin_original).

    Distingue "no tiene fecha límite" (N/A) de "llegó algo que no se entiende".
    """
    if isinstance(texto, str) and texto.strip().upper() == "N/A":
        return "sin_limite", None, None
    fecha = convertir_fecha(texto)
    if fecha:
        return "con_fecha", fecha, None
    original = None if texto is None else limpiar_texto(str(texto))[:100]
    return "desconocida", None, original or None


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
    id_valido = type(identificador) is int and 0 < identificador < 2**63
    if not tienda or not id_valido or not isinstance(titulo, str) or not enlace:
        return None
    nombre = limpiar_nombre(titulo)
    if not nombre:
        return None

    estado_fin, fin, fin_original = clasificar_fin(crudo.get("end_date"))

    return {
        "id": identificador,
        "nombre": nombre,
        "tienda": tienda,
        "solo_movil": "PC" not in plataformas and bool({"Android", "iOS"} & set(plataformas)),
        "precio_anterior": convertir_precio(crudo.get("worth")),
        "inicio": convertir_fecha(crudo.get("published_date")),
        "fin": fin,
        "estado_fin": estado_fin,
        "fin_original": fin_original,
        "url_imagen": enlace_seguro(crudo.get("image")),
        "enlace": enlace,
        "recolectado_en": recolectado_en,
        "descripcion": limpiar_parrafos(crudo.get("description")),
        "instrucciones": limpiar_parrafos(crudo.get("instructions")),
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
