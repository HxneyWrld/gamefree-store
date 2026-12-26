# Sin red: CheapShark se imita
import io
import json
import urllib.error
from datetime import datetime, timezone

import pytest

from main import actualizar_ofertas
from ofertas import MAXIMO, descargar_tienda, elegir, leer_ocultos, recoger, transformar_oferta


def cruda(**extra):
    return {"dealID": "abc%3D", "title": "Juego Inventado", "salePrice": "4.99", "normalPrice": "19.99",
            "savings": "75.037519", "steamRatingPercent": "90", "steamRatingCount": "1200",
            "thumb": "https://ejemplo/i.jpg", **extra}


def test_una_oferta_buena():
    r = transformar_oferta(cruda(), "GOG", "x")
    assert (r["tienda"], r["precio"], r["descuento"]) == ("GOG", 4.99, 75)
    assert r["enlace"] == "https://www.cheapshark.com/redirect?dealID=abc%3D"  # sin volver a codificar


@pytest.mark.parametrize("cambios", [
    {"savings": "69.9"}, {"salePrice": "0.00"}, {"salePrice": "25"},
    {"steamRatingPercent": "79"}, {"steamRatingCount": "499"}, {"steamRatingCount": None},
    {"title": "Juego - Original Soundtrack"}, {"title": "Juego Season Pass"}, {"title": "Juego Costume Pack"},
    {"title": "Hentai Puzzle"}, {"title": "Sex Simulator"}, {"dealID": "x y"}, {"dealID": None},
])
def test_descartadas(cambios):
    assert transformar_oferta(cruda(**cambios), "Steam", "x") is None


@pytest.mark.parametrize("titulo", ["The Jackbox Party Pack 3", "Sussex Story", "Ghost of a Tale"])
def test_palabras_parecidas_no_descartan(titulo):
    assert transformar_oferta(cruda(title=titulo), "Steam", "x")


def test_ocultar_a_mano(tmp_path):
    archivo = tmp_path / "ocultar.txt"
    archivo.write_text("# comentario\n  JUEGO inventado \n", encoding="utf-8")
    assert transformar_oferta(cruda(), "Steam", "x", leer_ocultos(archivo)) is None
    assert leer_ocultos(tmp_path / "no-existe") == set()


def test_maximo_y_sin_repetir():
    crudas = [cruda(dealID=f"d{i}", title=f"J{i // 2}") for i in range(100)]
    assert len(elegir(crudas, "Steam", "x")) == MAXIMO


AHORA = datetime(2026, 12, 26, tzinfo=timezone.utc)


def pasar(descargar):
    return recoger(AHORA, descargar=descargar, esperar=lambda s: None)


def test_si_una_tienda_falla_siguen_las_otras():
    def descargar(numero):
        if numero == 7:
            raise TimeoutError()
        return [cruda()]

    ofertas, fallos = pasar(descargar)
    assert [o["tienda"] for o in ofertas] == ["Steam", "Epic"] and fallos[0].startswith("GOG")


def test_con_429_no_insiste():
    llamadas = []

    def descargar(numero):
        llamadas.append(numero)
        raise urllib.error.HTTPError("x", 429, "x", {}, None)

    assert pasar(descargar)[0] == [] and llamadas == [1]


def test_la_consulta():
    class Respuesta(io.BytesIO):
        def __enter__(self):
            return self

    vistas = []

    def abrir(peticion, timeout):
        vistas.append(peticion)
        return Respuesta(b"[]")

    descargar_tienda(25, abrir=abrir)
    assert "storeID=25" in vistas[0].full_url and vistas[0].get_header("User-agent") == "gamefree-collector"


def test_sin_ofertas_se_vacia_la_tabla(tmp_path):
    enviado = []
    codigo = actualizar_ofertas(("u", "c"), recoger=lambda ocultos: ([], ["Steam: fallo"]),
                                subir=lambda lista, *a, funcion: enviado.append((lista, funcion)),
                                salida=tmp_path / "o.json")
    assert codigo == 1 and enviado == [([], "reemplazar_ofertas")]


def test_un_error_no_se_propaga(tmp_path):
    def falla(ocultos):
        raise RuntimeError("x")

    assert actualizar_ofertas(recoger=falla, salida=tmp_path / "o.json") == 1
    assert not (tmp_path / "o.json").exists()
