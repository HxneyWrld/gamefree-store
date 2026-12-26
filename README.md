# GameFree

Juegos de pago que están **gratis por tiempo limitado** en Steam, Epic Games Store y GOG.

**Web publicada:** https://gamefree.store

![GameFree en computador](docs/capturas/escritorio.jpg)

<img src="docs/capturas/celular.jpg" alt="GameFree en celular" width="300">

## Qué hace

- Destaca el juego que vence primero, con una cuenta regresiva.
- Cada juego tiene su ficha, con los pasos para reclamarlo en español y vista previa al compartirla.
- "Ya lo reclamé": marca y oculta juegos, sin crear cuenta (se guarda en tu navegador).
- Recordatorio en Google Calendar o en un archivo `.ics`.
- Avisa si basta con la cuenta de la tienda o si piden registro en otro sitio.
- Permite filtrar por tienda y buscar por nombre; el filtro queda en la dirección, para compartirlo.
- Marca en naranja lo que vence en menos de 48 horas.
- Distingue entre un juego sin fecha límite y uno cuya fecha está por confirmar.
- Se actualiza sola cada pocas horas.
- Avisa en un canal de Telegram cuando aparece un juego gratis nuevo, sin repetir avisos.

Las ofertas con descuento todavía no están: aparecen como "Pronto".

## Cómo funciona

```mermaid
flowchart LR
    GP[API de GamerPower] -->|lista de juegos| R[Recolector en Python]
    GA[GitHub Actions<br>cada 3 horas] -.lo ejecuta.-> R
    R -->|guarda con clave secreta| S[(Supabase<br>PostgreSQL)]
    R -->|avisa los nuevos| T[Canal de Telegram]
    S -->|lee con clave publicable| W[Web en Next.js]
    W --> V[Visitante]
```

1. **El recolector** pide la lista a GamerPower, se queda con Steam, Epic y GOG, y limpia nombres, precios y fechas.
2. **La base de datos** inserta o actualiza cada juego por su identificador, así no hay duplicados. Los que vencen o dejan de aparecer se ocultan.
3. **La web** consulta la base desde el servidor y guarda la respuesta hasta 15 minutos.

Decisiones que vale la pena mencionar:

- **Permisos en la base de datos:** con Row Level Security, la clave de la web solo puede leer. Escribir requiere la clave secreta, que usa únicamente el recolector.
- **Guardado todo o nada:** si una fila falla, no se guarda ninguna.
- **Ante un fallo:** una respuesta vacía no borra la lista anterior, y la web avisa si los datos tienen más de 24 horas.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Web | Next.js 16, React 19, TypeScript, CSS |
| Recolector | Python (solo biblioteca estándar) |
| Base de datos | PostgreSQL en Supabase |
| Automatización | GitHub Actions |
| Pruebas | pytest, ESLint |

## Organización

```
web/           La página (Next.js)
  app/         Portada, ficha, créditos, errores, SEO y estilos
  components/  Piezas de la pantalla
  lib/         Lectura de datos y cálculos de tiempo
recolector/    El programa que trae los juegos, y sus pruebas
supabase/      Tabla, permisos y función de guardado (SQL, en orden)
.github/       Flujo que ejecuta el recolector
maqueta/       Diseño previo en HTML
docs/          Capturas
```

## Ejecutarlo en local

Necesitas Node.js 20.9 o superior y Python (desarrollado con 3.15). Los comandos son de PowerShell.

### La web, con datos de ejemplo

No necesita claves ni base de datos.

```powershell
cd web
npm.cmd ci
npm.cmd run dev
```

Abre http://localhost:3000. Las portadas de ejemplo no están en el repositorio, así que verás un recuadro con el nombre de cada juego.

### Con tu propia base de Supabase

1. Crea un proyecto y ejecuta en el SQL Editor `supabase/esquema.sql` después `supabase/tanda1.sql` y por último `supabase/tanda2.sql`.
2. Copia `web/.env.example` como `web/.env` y `recolector/.env.example` como `recolector/.env`.
3. Completa las variables. La clave publicable va en la web y la secreta solo en el recolector. Los archivos `.env` no se suben a Git.
4. Ejecuta el recolector y luego la web:

```powershell
cd recolector
python main.py
```

Sin claves, el recolector solo guarda una copia en `recolector/salida/juegos.json`.

Para la actualización automática, crea en el repositorio los secretos `SUPABASE_URL` y `SUPABASE_SECRET_KEY`. Para los avisos, además `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` (el bot debe ser administrador del canal).

## Pruebas

Recolector (93 pruebas, sin conexión a internet):

```powershell
cd recolector
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

Web (pruebas de los pasos, el sello, el recordatorio y las fechas; revisión de código y compilación):

```powershell
cd web
npm.cmd test
npm.cmd run lint
npm.cmd run build
```

## Limitaciones conocidas

- GamerPower no indica la zona horaria de sus fechas; se interpretan como UTC.
- El botón "Ver cómo reclamar" lleva a GamerPower, no directamente a la tienda.

## Créditos

Los datos y las imágenes de los juegos provienen de [GamerPower.com](https://www.gamerpower.com/). Los nombres, marcas y portadas, incluidas las que aparecen en las capturas, pertenecen a sus respectivos dueños. GameFree no está afiliado a GamerPower ni a las tiendas mencionadas.
