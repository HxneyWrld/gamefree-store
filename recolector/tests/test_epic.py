# Sin red: respuesta de Epic inventada con el formato real
from datetime import datetime, timezone

from epic import confirmar
from main import ejecutar

AHORA = datetime(2026, 12, 26, 3, 0, tzinfo=timezone.utc)


def elemento(titulo, fin="2026-12-26T16:00:00.000Z", paga=0, inicio="2026-12-25T16:00:00.000Z"):
    oferta = {"startDate": inicio, "endDate": fin, "discountSetting": {"discountPercentage": paga}}
    return {"title": titulo, "promotions": {"promotionalOffers": [{"promotionalOffers": [oferta]}]}}


def juego(nombre="DEATHLOOP", tienda="Epic", solo_movil=False):
    return {"nombre": nombre, "tienda": tienda, "solo_movil": solo_movil,
            "fin": "2026-12-26T23:59:00Z", "estado_fin": "con_fecha", "fin_original": None}


def probar(j, *elementos):
    confirmar([j], list(elementos), AHORA)
    return j["fin"], j["fin_verificada"]


def test_usa_la_fecha_de_epic():
    assert probar(juego(), elemento("Deathloop™")) == ("2026-12-26T16:00:00Z", True)


def test_ante_la_duda_no_cambia_nada():
    sin_cambio = ("2026-12-26T23:59:00Z", False)
    assert probar(juego(), elemento("DEATHLOOP Deluxe")) == sin_cambio
    assert probar(juego(), elemento("DEATHLOOP"), elemento("DEATHLOOP")) == sin_cambio
    assert probar(juego(), elemento("DEATHLOOP", paga=50)) == sin_cambio  # descuento, no regalo
    assert probar(juego(), elemento("DEATHLOOP", inicio="2026-12-27T16:00:00.000Z", fin="2027-01-03T16:00:00.000Z")) == sin_cambio
    assert probar(juego(), {"title": "DEATHLOOP", "promotions": None}) == sin_cambio
    assert probar(juego(tienda="Steam"), elemento("DEATHLOOP")) == sin_cambio
    assert probar(juego(solo_movil=True), elemento("DEATHLOOP")) == sin_cambio


def test_si_epic_falla_se_guarda_igual(tmp_path):
    def confirmar_fechas(juegos):
        juegos[0]["fin"] = "a medias"
        raise OSError("sin red")

    crudo = {"id": 1, "title": "Juego", "platforms": "PC, Epic Games Store", "end_date": "2026-12-26 23:59:00",
             "open_giveaway_url": "https://www.gamerpower.com/open/x"}
    guardados = []
    codigo = ejecutar(descargar=lambda: [crudo], salida=tmp_path / "j.json",
                      enviar=guardados.extend, verificar=confirmar_fechas)
    assert codigo == 0
    assert guardados[0]["fin"] == "2026-12-26T23:59:00Z" and guardados[0]["fin_verificada"] is False
