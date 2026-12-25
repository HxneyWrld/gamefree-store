# Sin red: la respuesta de GamerPower se imita
import json
import urllib.error

import pytest

from main import ejecutar
from obtener import INTENTOS, ErrorRecoleccion, descargar

ANTERIOR = '[{"nombre": "lista anterior"}]'


class Respuesta:
    def __init__(self, cuerpo, status=200):
        self.status = status
        self.cuerpo = cuerpo

    def read(self):
        return self.cuerpo

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def servidor(*respuestas):
    """Entrega las respuestas en orden y cuenta cuántas veces se le preguntó."""
    pendientes = list(respuestas)
    llamadas = []

    def abrir(peticion, timeout):
        llamadas.append(peticion)
        actual = pendientes.pop(0) if len(pendientes) > 1 else pendientes[0]
        if isinstance(actual, Exception):
            raise actual
        return actual

    return abrir, llamadas


def pedir(abrir):
    return descargar(abrir=abrir, esperar=lambda segundos: None)


def error_http(codigo):
    return urllib.error.HTTPError("https://ejemplo", codigo, "error", {}, None)


def test_se_identifica():
    abrir, llamadas = servidor(Respuesta(b'[{"id": 1}]'))
    assert pedir(abrir) == [{"id": 1}]
    assert llamadas[0].get_header("User-agent") == "gamefree-collector"


def test_reintenta_y_se_recupera():
    abrir, llamadas = servidor(urllib.error.URLError("sin red"), error_http(503), Respuesta(b'[{"id": 1}]'))
    assert pedir(abrir) == [{"id": 1}]
    assert len(llamadas) == 3


@pytest.mark.parametrize(
    "respuesta, intentos",
    [
        (urllib.error.URLError("sin red"), INTENTOS),
        (TimeoutError(), INTENTOS),
        (error_http(429), INTENTOS),
        (error_http(404), 1),
        (Respuesta(b""), INTENTOS),
        (Respuesta(b"<html>"), INTENTOS),
        (Respuesta(b"[]"), 1),
        (Respuesta(b'{"status": 0}'), 1),
        (Respuesta(b'{"status": 0}', status=201), 1),
    ],
)
def test_fallos_de_descarga(respuesta, intentos):
    abrir, llamadas = servidor(respuesta)
    with pytest.raises(ErrorRecoleccion):
        pedir(abrir)
    assert len(llamadas) == intentos


@pytest.mark.parametrize(
    "respuesta",
    [
        urllib.error.URLError("sin red"),
        Respuesta(b""),
        Respuesta(b"[]"),
        # Llega una lista, pero sin nada de Steam, Epic ni GOG
        Respuesta(json.dumps([{"id": 1, "platforms": "PC, Itch.io"}]).encode()),
    ],
)
def test_si_falla_no_pisa_el_archivo_anterior(tmp_path, respuesta):
    salida = tmp_path / "juegos.json"
    salida.write_text(ANTERIOR, encoding="utf-8")
    abrir, _ = servidor(respuesta)
    assert ejecutar(descargar=lambda: pedir(abrir), salida=salida) == 1
    assert salida.read_text(encoding="utf-8") == ANTERIOR


def test_si_funciona_reemplaza_el_archivo(tmp_path):
    salida = tmp_path / "salida" / "juegos.json"
    crudo = {
        "id": 9,
        "title": "Ñandú (GOG) Giveaway",
        "platforms": "PC, GOG",
        "open_giveaway_url": "https://www.gamerpower.com/open/nandu",
    }
    assert ejecutar(descargar=lambda: [crudo], salida=salida) == 0
    assert json.loads(salida.read_text(encoding="utf-8"))[0]["nombre"] == "Ñandú"
    assert not salida.with_suffix(".tmp").exists()
