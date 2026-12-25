# Sin red y con claves inventadas
import io
import json
import urllib.error

import pytest

from main import ejecutar
from obtener import INTENTOS, ErrorRecoleccion
from subir import leer_config, subir

URL = "https://proyecto-inventado.supabase.co"


class Respuesta:
    def read(self):
        return b"1"

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


def enviar(abrir):
    subir([{"id": 1}], URL, "clave-inventada", abrir=abrir, esperar=lambda s: None)


def test_envia_la_lista_con_la_clave():
    peticiones = []

    def abrir(peticion, timeout):
        peticiones.append(peticion)
        return Respuesta()

    enviar(abrir)
    peticion = peticiones[0]
    assert peticion.full_url == f"{URL}/rest/v1/rpc/guardar_juegos"
    assert peticion.get_method() == "POST"
    assert peticion.get_header("Apikey") == "clave-inventada"
    assert json.loads(peticion.data) == {"lista": [{"id": 1}]}


@pytest.mark.parametrize("codigo, intentos", [(401, 1), (400, 1), (500, INTENTOS), (429, INTENTOS)])
def test_errores_de_supabase(codigo, intentos):
    llamadas = []

    def abrir(peticion, timeout):
        llamadas.append(1)
        raise urllib.error.HTTPError(URL, codigo, "error", {}, io.BytesIO(b'{"message":"no"}'))

    with pytest.raises(ErrorRecoleccion) as error:
        enviar(abrir)
    assert len(llamadas) == intentos
    assert "clave-inventada" not in str(error.value)


def test_config_desde_el_archivo(tmp_path):
    archivo = tmp_path / ".env"
    archivo.write_text(f'# comentario\nSUPABASE_URL="{URL}/"\nSUPABASE_SECRET_KEY=abc\n', encoding="utf-8-sig")
    assert leer_config(archivo, entorno={}) == (URL, "abc")


def test_el_entorno_manda_sobre_el_archivo(tmp_path):
    archivo = tmp_path / ".env"
    archivo.write_text(f"SUPABASE_URL={URL}\nSUPABASE_SECRET_KEY=abc\n", encoding="utf-8")
    assert leer_config(archivo, entorno={"SUPABASE_SECRET_KEY": "otra"}) == (URL, "otra")


def test_ignora_saltos_de_linea_en_el_entorno(tmp_path):
    entorno = {"SUPABASE_URL": f"{URL}\n", "SUPABASE_SECRET_KEY": " abc\r\n"}
    assert leer_config(tmp_path / "no-existe", entorno=entorno) == (URL, "abc")


def test_sin_claves(tmp_path):
    assert leer_config(tmp_path / "no-existe", entorno={}) is None


@pytest.mark.parametrize(
    "entorno",
    [{"SUPABASE_URL": URL}, {"SUPABASE_SECRET_KEY": "abc"}, {"SUPABASE_URL": "http://sitio", "SUPABASE_SECRET_KEY": "abc"}],
)
def test_config_incompleta_o_insegura(tmp_path, entorno):
    with pytest.raises(ErrorRecoleccion):
        leer_config(tmp_path / "no-existe", entorno=entorno)


def test_si_supabase_falla_no_pisa_el_archivo(tmp_path):
    salida = tmp_path / "juegos.json"
    salida.write_text("anterior", encoding="utf-8")
    crudo = {"id": 1, "title": "Uno", "platforms": "PC, GOG", "open_giveaway_url": "https://www.gamerpower.com/open/uno"}

    def falla(juegos):
        raise ErrorRecoleccion("sin conexión")

    assert ejecutar(descargar=lambda: [crudo], salida=salida, enviar=falla) == 1
    assert salida.read_text(encoding="utf-8") == "anterior"
