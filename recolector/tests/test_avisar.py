# Sin red y con datos inventados
import io
import json
import socket
import urllib.error
import urllib.parse

import pytest

from avisar import ErrorAviso, avisar, leer_telegram, redactar
from main import ejecutar

URL = "https://proyecto-inventado.supabase.co"
TOKEN = "123456:token-inventado"


def juego(id, **extra):
    return {"id": id, "nombre": f"Juego {id}", "tienda": "GOG", "solo_movil": False,
            "fin": "2999-12-28T23:59:00+00:00", "estado_fin": "con_fecha", "fin_verificada": True, **extra}


class Respuesta(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class Mundo:
    """Imita la tabla de Supabase y Telegram. `fallos` se consume en orden, uno por mensaje."""

    def __init__(self, *juegos, fallos=()):
        self.juegos = {j["id"]: j for j in juegos}
        self.marcados = set()
        self.enviados = []
        self.fallos = list(fallos)

    def abrir(self, peticion, timeout):
        partes = urllib.parse.urlsplit(peticion.full_url)
        datos = json.loads(peticion.data) if peticion.data else None
        if partes.netloc == "api.telegram.org":
            fallo = self.fallos.pop(0) if self.fallos else None
            if fallo:
                raise fallo
            self.enviados.append(datos["text"])
            return Respuesta(b'{"ok":true}')
        consulta = dict(urllib.parse.parse_qsl(partes.query))
        if peticion.get_method() == "GET":
            filas = [j for i, j in self.juegos.items() if i not in self.marcados]
        else:
            id = int(consulta["id"].removeprefix("eq."))
            if datos["avisado_en"] is None:
                self.marcados.discard(id)
                filas = []
            elif id in self.marcados:
                filas = []
            else:
                self.marcados.add(id)
                filas = [self.juegos[id]]
        return Respuesta(json.dumps(filas).encode())

    def avisar(self):
        return avisar(URL, "clave-inventada", TOKEN, "@canal", abrir=self.abrir, esperar=lambda s: None)


def http(codigo):
    return urllib.error.HTTPError("x", codigo, "x", {}, io.BytesIO(b'{"description":"motivo"}'))


def test_envia_cada_juego_una_sola_vez():
    mundo = Mundo(juego(1), juego(2))
    assert mundo.avisar() == 2
    assert mundo.avisar() == 0
    assert len(mundo.enviados) == 2


@pytest.mark.parametrize("fallo", [http(401), http(429), urllib.error.URLError(socket.gaierror())])
def test_si_seguro_no_salio_se_reintenta_despues(fallo):
    mundo = Mundo(juego(1), juego(2), fallos=[fallo])
    with pytest.raises(ErrorAviso):
        mundo.avisar()
    assert mundo.marcados == set()  # el 1 se libera y con el 2 no se sigue
    assert mundo.avisar() == 2


@pytest.mark.parametrize("fallo", [http(502), TimeoutError(), ConnectionResetError()])
def test_ante_la_duda_no_se_repite(fallo):
    mundo = Mundo(juego(1), fallos=[fallo])
    with pytest.raises(ErrorAviso):
        mundo.avisar()
    assert mundo.avisar() == 0


def test_un_mensaje_rechazado_no_frena_a_los_demas():
    mundo = Mundo(juego(1), juego(2), fallos=[http(400)])
    with pytest.raises(ErrorAviso, match="Enviados 1 de 2"):
        mundo.avisar()
    assert mundo.marcados == {2}


def test_el_error_no_muestra_el_token():
    mundo = Mundo(juego(1), fallos=[OSError(f"https://api.telegram.org/bot{TOKEN}")])
    with pytest.raises(ErrorAviso) as error:
        mundo.avisar()
    assert TOKEN not in str(error.value)


def test_mensaje():
    texto = redactar(juego(7, solo_movil=True))
    assert texto.splitlines()[0] == "🎮 Gratis en GOG: Juego 7 (solo móvil)"
    assert "Hasta el 28 de diciembre, 18:59 (hora de Colombia)" in texto
    assert "https://gamefree.store/juego/7" in texto
    assert texto.endswith("https://gamefree.store/juego/7")
    assert "Sin fecha límite" in redactar(juego(1, fin=None, estado_fin="sin_limite"))
    # De madrugada en UTC todavía es el día anterior en Colombia
    assert "31 de diciembre, 22:00" in redactar(juego(1, fin="3000-01-01T03:00:00+00:00"))
    aproximado = redactar(juego(1, fin_verificada=False))
    assert "alrededor del 28 de diciembre" in aproximado and "18:59" not in aproximado
    assert "Fecha por confirmar" in redactar(juego(1, fin=None, estado_fin="desconocida"))


def test_configuracion(tmp_path):
    nada = tmp_path / "no-existe"
    assert leer_telegram(nada, {}) is None
    completo = {"TELEGRAM_BOT_TOKEN": TOKEN + "\n", "TELEGRAM_CHAT_ID": "@canal"}
    assert leer_telegram(nada, completo) == (TOKEN, "@canal")
    for mal in [{"TELEGRAM_BOT_TOKEN": TOKEN}, {"TELEGRAM_CHAT_ID": "@canal"},
                {"TELEGRAM_BOT_TOKEN": "con espacio", "TELEGRAM_CHAT_ID": "@canal"}]:
        with pytest.raises(ErrorAviso):
            leer_telegram(nada, mal)


@pytest.mark.parametrize("error", [ErrorAviso("Telegram caído"), RuntimeError(TOKEN)])
def test_un_fallo_de_telegram_no_impide_guardar(tmp_path, capsys, error):
    def anunciar():
        raise error

    crudo = {"id": 1, "title": "Juego", "platforms": "PC, Steam", "end_date": "N/A",
             "open_giveaway_url": "https://www.gamerpower.com/open/x"}
    guardados = []
    salida = tmp_path / "juegos.json"
    codigo = ejecutar(descargar=lambda: [crudo], salida=salida, enviar=guardados.extend, anunciar=anunciar)
    assert codigo == 1
    assert salida.exists() and len(guardados) == 1
    assert TOKEN not in capsys.readouterr().err


def test_los_indies_no_se_avisan():
    consultas = []

    def abrir(peticion, timeout):
        consultas.append(urllib.parse.unquote_plus(peticion.full_url))
        return Respuesta(b"[]")

    assert avisar(URL, "c", TOKEN, "@canal", abrir=abrir) == 0
    assert "tienda=in.(Steam,Epic,GOG)" in consultas[0]
