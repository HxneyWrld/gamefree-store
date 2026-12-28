# GameFree

Web que reúne los juegos de pago que están **gratis por tiempo limitado** en Steam, Epic Games Store y GOG, y avisa cuando aparece uno nuevo. Los juegos de itch.io van en una sección aparte, "Indies", sin avisos.

**Web:** https://gamefree.store · **Canal de Telegram:** https://t.me/gamefreeco

![GameFree en computador](docs/capturas/escritorio.jpg)

<img src="docs/capturas/celular.jpg" alt="GameFree en celular" width="300">

## Qué hace

- **Destaca el juego que vence primero**, con una cuenta regresiva.
- **Muestra el tiempo que queda con un reloj de arena** en píxeles en cada tarjeta: naranja si faltan menos de 48 horas y gris si no hay fecha límite. Respeta la opción de reducir movimiento.
- **Explica cómo reclamar cada juego:** "Ver cómo reclamar" abre su ficha, y desde ahí "Ir a la oferta" pasa por GamerPower.
- **Traduce los pasos al español** cuando reconoce todas las instrucciones; si no, muestra las originales en inglés.
- **Indica si piden registro en otro sitio** o si basta la cuenta de la tienda, solo cuando hay certeza.
- **Avisa por Telegram** cuando sale un juego gratis nuevo, sin repetir avisos.
- **Recuerda lo que ya reclamaste**, sin crear cuenta (se guarda en tu navegador).
- **Crea un recordatorio** en Google Calendar o en un archivo `.ics`.
- **Filtra por tienda y busca por nombre**; el filtro queda en la dirección, para compartirlo.

### Ofertas

En [/ofertas](https://gamefree.store/ofertas) hay juegos de Steam, GOG y Epic con 70 % de descuento o más, tomados de CheapShark:

- Hasta 20 por tienda, con al menos 500 reseñas en Steam y 80 % positivas, para dejar fuera complementos y relleno.
- Se descartan por el nombre bandas sonoras, pases de temporada y contenido para adultos, y hay una lista para ocultar títulos a mano.
- Precios en dólares, de referencia en EE. UU.
- Sin historial: cada actualización reemplaza las anteriores, y una oferta sin confirmar en 12 horas deja de mostrarse.

## Cómo funciona

```mermaid
flowchart LR
    GP[API de GamerPower] -->|lista de juegos| R[Recolector en Python]
    CS[API de CheapShark] -->|ofertas| R
    C[pg_cron en Supabase<br>cada 3 horas] -.lanza.-> GA[GitHub Actions]
    GA -.ejecuta.-> R
    R -->|guarda con clave secreta| S[(Supabase<br>PostgreSQL)]
    R -->|avisa los nuevos| T[Canal de Telegram]
    S -->|lee con clave publicable| W[Web en Next.js]
    W --> V[Visitante]
```

1. **El recolector** pide la lista a GamerPower, se queda con Steam, Epic, GOG e itch.io, y limpia nombres, precios y fechas. En itch.io comprueba además que el juego siga con un 100 % de rebaja y toma de ahí la fecha de fin.
2. **La base de datos** inserta o actualiza cada juego por su identificador, así no hay duplicados.
3. **Las ofertas** van aparte: una consulta por tienda a CheapShark y una tabla propia. Si fallan, los juegos gratis no se afectan.
4. **La web** consulta la base desde el servidor y guarda la respuesta hasta 15 minutos.

## Decisiones técnicas

- **Permisos en la base de datos:** con Row Level Security, la clave de la web solo puede leer los juegos vigentes. Escribir requiere la clave secreta, que usa únicamente el recolector.
- **Guardado todo o nada:** si una fila falla, no se guarda ninguna.
- **Ante un fallo:** una respuesta vacía no borra la lista anterior, un error de Telegram no impide guardar y la web advierte si los datos tienen más de 24 horas.
- **Reloj propio:** el programador de GitHub Actions se atrasaba y omitía turnos, así que `pg_cron` lanza el flujo por la API de GitHub, con un token que solo puede usar Actions en este repositorio y se guarda cifrado en Supabase Vault. El programador de GitHub queda de respaldo.
- **Avisos sin duplicados:** cada juego se marca antes de enviarlo. La marca solo se quita si es seguro que el mensaje no salió.
- **Pensada para buscadores:** los juegos llegan en el HTML, con sitemap, vista previa al compartir y datos estructurados.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Web | Next.js 16, React 19, TypeScript, CSS |
| Recolector | Python (solo biblioteca estándar) |
| Base de datos | PostgreSQL en Supabase |
| Avisos | Bot API de Telegram |
| Automatización | GitHub Actions, lanzado con `pg_cron` y `pg_net` de Supabase |
| Publicación | Vercel |
| Pruebas | pytest, `node --test`, ESLint |

## Organización

```
web/           La página (Next.js)
  app/         Portada, ficha, créditos, errores, SEO y estilos
  components/  Piezas de la pantalla
  lib/         Datos, fechas, pasos en español y recordatorios
  tests/       Pruebas de la web
recolector/    El programa que trae los juegos y las ofertas y avisa, con sus pruebas
supabase/      Tabla, permisos, función de guardado y reloj del recolector (SQL)
.github/       Flujo que ejecuta el recolector
maqueta/       Diseños previos en HTML
docs/          Capturas
```

## Ejecutar la web en local

Usa datos de ejemplo: no necesita claves ni base de datos. Requiere Node.js 20.9 o superior. Los comandos son de PowerShell.

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Abre http://localhost:3000. Los datos de ejemplo tienen fecha fija, así que los juegos ya vencidos no aparecen. Sus portadas no están en el repositorio: verás un recuadro con el nombre.

## Pruebas

Recolector: 145 pruebas, sin conexión a internet (desarrollado con Python 3.15).

```powershell
cd recolector
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

Web: 35 pruebas de los pasos, los textos para buscadores, el encabezado, el sello, el recordatorio, las fechas, el reloj de arena y la limpieza de direcciones para la analítica, además de revisión de código y compilación. Las pruebas requieren Node.js 22.18 o superior.

```powershell
cd web
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Limitaciones conocidas

- GamerPower no indica la zona horaria de sus fechas; se interpretan como UTC.
- El enlace "Ir a la oferta" pasa por GamerPower, no va directo a la tienda (en las ofertas, por CheapShark).
- CheapShark no indica si algo es un complemento o contenido para adultos: el filtro por nombre y reseñas puede dejar pasar alguno.

## Créditos

Los datos y las imágenes de los juegos gratis provienen de [GamerPower.com](https://www.gamerpower.com/), y las ofertas, de [CheapShark](https://www.cheapshark.com/). Los nombres, marcas y portadas, incluidas las que aparecen en las capturas, pertenecen a sus respectivos dueños. GameFree no está afiliado a GamerPower, a CheapShark, a las tiendas mencionadas ni a Telegram.
