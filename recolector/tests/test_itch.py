# Sin red: GamerPower e itch.io se imitan
import io
import json
import urllib.error
from datetime import datetime, timezone

import pytest

from itch import DESCARTAR, pagina_valida, revisar
from main import ejecutar
from subir import leer_paginas
from transformar import transformar_juego

AHORA = datetime(2026, 12, 26, 12, 0, tzinfo=timezone.utc)
PAGINA = "https://autor.itch.io/juego"


def juego(**extra):
    return {"id": 1, "nombre": "J", "tienda": "Itch.io", "inicio": "2026-12-20T00:00:00Z",
            "fin": "2027-01-05T23:59:00Z", "estado_fin": "con_fecha", "fin_original": None,
            "enlace": "https://www.gamerpower.com/open/j", **extra}


def mundo(rebaja="vigente", destino=PAGINA, estado_pagina=301, estado_datos=200):
    """Imita los dos sitios y anota qué se pidió."""
    pedidas = []
    if rebaja == "vigente":
        rebaja = {"rate": 100, "end_date": "2027-01-05 18:00:00"}

    def pedir(url, seguir=True):
        pedidas.append(url)
        if "gamerpower.com" in url:
            assert not seguir
            return estado_pagina, destino, b""
        datos = {"title": "J", "price": "$0.00", **({"sale": rebaja} if rebaja else {})}
        return estado_datos, None, json.dumps(datos).encode()

    return pedir, pedidas


def pasar(juegos, pedir, conocidas=None):
    return revisar(juegos, AHORA, conocidas, pedir=pedir, esperar=lambda s: None)


def test_con_rebaja_queda_con_la_fecha_de_itch_confirmada():
    pedir, pedidas = mundo()
    [r] = pasar([juego()], pedir)
    assert (r["fin"], r["fin_verificada"], r["url_tienda"]) == ("2027-01-05T18:00:00Z", True, PAGINA)
    assert pedidas == ["https://www.gamerpower.com/open/j", f"{PAGINA}/data.json"]


def test_un_juego_ya_conocido_no_vuelve_a_preguntar_a_gamerpower():
    pedir, pedidas = mundo()
    pasar([juego()], pedir, {1: PAGINA})
    assert pedidas == [f"{PAGINA}/data.json"]


@pytest.mark.parametrize("cambios", [
    {"rebaja": None},  # precio libre: nunca fue de pago por tiempo limitado
    {"rebaja": {"rate": 50, "end_date": "2027-01-05 18:00:00"}},
    {"rebaja": {"rate": 100, "end_date": "2026-12-26 11:00:00"}},  # ya terminó
    {"estado_datos": 404},
    {"estado_pagina": 404},
    {"destino": "https://otro-sitio.com/juego"},
])
def test_se_descarta_cuando_hay_certeza(cambios):
    pedir, _ = mundo(**cambios)
    assert pasar([juego()], pedir) == []


@pytest.mark.parametrize("cambios", [{"estado_datos": 503}, {"estado_datos": 429}, {"estado_pagina": 0}])
def test_si_no_responde_se_queda_como_aproximada(cambios):
    pedir, _ = mundo(**cambios)
    [r] = pasar([juego()], pedir)
    assert (r["fin"], r["fin_verificada"]) == ("2027-01-05T23:59:00Z", False)


@pytest.mark.parametrize("inicio, queda", [
    ("2026-12-01T00:00:00Z", True),
    ("2026-11-20T00:00:00Z", False),  # sin fecha y con más de 30 días
    (None, False),
])
def test_sin_confirmar_y_sin_fecha_solo_los_recientes(inicio, queda):
    pedir, _ = mundo(estado_datos=503)
    sin_fecha = juego(fin=None, estado_fin="sin_limite", inicio=inicio)
    assert bool(pasar([sin_fecha], pedir)) is queda


def test_los_demas_juegos_no_se_tocan():
    pedir, pedidas = mundo()
    steam = juego(tienda="Steam")
    assert pasar([steam], pedir) == [steam] and not pedidas


@pytest.mark.parametrize("url", [
    "http://a.itch.io/x", "https://itch.io.evil.com/x", "https://a.itch.io@evil.com/x",
    "https://a.itch.io:8080/x", "https://a.itch.io/", None,
])
def test_solo_paginas_de_itch(url):
    assert pagina_valida(url) is None


def crudo(**extra):
    return {"id": 2, "title": "Juego (itchio) Giveaway", "platforms": "PC, Itch.io, DRM-Free",
            "open_giveaway_url": "https://www.gamerpower.com/open/j", **extra}


def test_transformar_acepta_itch_y_deja_fuera_indiegala():
    r = transformar_juego(crudo(), "x")
    assert (r["tienda"], r["nombre"]) == ("Itch.io", "Juego")
    assert transformar_juego(crudo(title="J (IndieGala) Giveaway", platforms="PC, DRM-Free"), "x") is None
    assert transformar_juego(crudo(platforms="PC, Steam, Itch.io"), "x")["tienda"] == "Steam"


def test_solo_indies_no_pisa_la_lista(tmp_path):
    assert ejecutar(descargar=lambda: [crudo()], salida=tmp_path / "j.json", revisar=lambda j: j) == 1


def test_paginas_guardadas():
    class Respuesta(io.BytesIO):
        def __enter__(self):
            return self

    ok = lambda p, timeout: Respuesta(json.dumps([{"id": 1, "url_tienda": PAGINA}]).encode())
    assert leer_paginas("https://s", "c", abrir=ok) == {1: PAGINA}

    def falla(p, timeout):
        raise urllib.error.URLError("sin columna")

    assert leer_paginas("https://s", "c", abrir=falla) == {}
