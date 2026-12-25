# Todos los datos son inventados
from datetime import datetime, timezone

import pytest

from transformar import convertir_fecha, convertir_precio, limpiar_nombre, transformar

AHORA = datetime(2026, 12, 25, 12, 0, tzinfo=timezone.utc)


def juego(**cambios):
    base = {
        "id": 1,
        "title": "Juego Inventado (Epic Games) Giveaway",
        "platforms": "PC, Epic Games Store",
        "worth": "$19.99",
        "published_date": "2026-12-20 10:00:00",
        "end_date": "2026-12-30 23:59:00",
        "status": "Active",
        "image": "https://www.gamerpower.com/offers/1b/inventada.jpg",
        "open_giveaway_url": "https://www.gamerpower.com/open/inventado",
    }
    return {**base, **cambios}


def test_juego_normal():
    assert transformar([juego()], AHORA) == [
        {
            "id": 1,
            "nombre": "Juego Inventado",
            "tienda": "Epic",
            "solo_movil": False,
            "precio_anterior": 19.99,
            "inicio": "2026-12-20T10:00:00Z",
            "fin": "2026-12-30T23:59:00Z",
            "url_imagen": "https://www.gamerpower.com/offers/1b/inventada.jpg",
            "enlace": "https://www.gamerpower.com/open/inventado",
            "recolectado_en": "2026-12-25T12:00:00Z",
        }
    ]


@pytest.mark.parametrize(
    "plataformas, tienda",
    [("PC, Steam", "Steam"), ("PC, GOG", "GOG"), ("PC, Epic Games Store", "Epic")],
)
def test_tiendas(plataformas, tienda):
    assert transformar([juego(platforms=plataformas)], AHORA)[0]["tienda"] == tienda


def test_descarta_otras_tiendas_y_vencidos():
    crudos = [juego(platforms="PC, Itch.io"), juego(status="Expired")]
    assert transformar(crudos, AHORA) == []


def test_solo_movil():
    movil = juego(platforms="Epic Games Store, Android, iOS")
    assert transformar([movil], AHORA)[0]["solo_movil"] is True


@pytest.mark.parametrize(
    "titulo, nombre",
    [
        ("Uno (Steam) Key Giveaway", "Uno"),
        ("Dos (Mobile) Giveaway", "Dos"),
        ("Tres (Remastered) (GOG) Giveaway", "Tres (Remastered)"),
    ],
)
def test_nombres(titulo, nombre):
    assert limpiar_nombre(titulo) == nombre


@pytest.mark.parametrize("fecha", ["N/A", "", None, 123, "pronto", "2026-13-45 99:00:00", "31/12/2026"])
def test_sin_fecha_o_con_fecha_rara_queda_vacia(fecha):
    resultado = transformar([juego(end_date=fecha, published_date=fecha)], AHORA)
    assert len(resultado) == 1
    assert resultado[0]["fin"] is None
    assert resultado[0]["inicio"] is None


def test_fecha_ausente():
    crudo = juego()
    del crudo["end_date"]
    assert transformar([crudo], AHORA)[0]["fin"] is None


@pytest.mark.parametrize(
    "texto, precio",
    [("$59.99", 59.99), ("$1,299.00", 1299.0), ("N/A", None), ("gratis", None), (None, None), ("$-5", None)],
)
def test_precios(texto, precio):
    assert convertir_precio(texto) == precio


def test_fecha_en_utc():
    assert convertir_fecha("2026-12-31 23:59:59") == "2026-12-31T23:59:59Z"


@pytest.mark.parametrize(
    "roto",
    [
        None,
        "texto",
        [],
        {},
        juego(id=None),
        juego(id="7"),
        juego(title=None),
        juego(title="(Steam) Giveaway"),
        juego(platforms=5),
        juego(open_giveaway_url=None),
        juego(open_giveaway_url="javascript:alert(1)"),
    ],
)
def test_un_dato_raro_no_rompe_a_los_demas(roto):
    resultado = transformar([roto, juego(id=2)], AHORA)
    assert [j["id"] for j in resultado] == [2]


def test_imagen_de_otro_sitio_queda_vacia():
    assert transformar([juego(image="http://otro.example/x.jpg")], AHORA)[0]["url_imagen"] is None


def test_no_repite_juegos():
    assert len(transformar([juego(), juego()], AHORA)) == 1
