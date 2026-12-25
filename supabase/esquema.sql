-- GameFree: se pega completo en el SQL Editor de Supabase.
-- Se puede ejecutar más de una vez.

-- 1. La tabla
create table if not exists public.juegos (
  id              bigint primary key,          -- id de GamerPower: evita duplicados
  nombre          text not null check (nombre <> ''),
  tienda          text not null check (tienda in ('Steam', 'Epic', 'GOG')),
  solo_movil      boolean not null default false,
  precio_anterior numeric(10,2) check (precio_anterior >= 0),
  inicio          timestamptz,
  fin             timestamptz,
  estado_fin      text not null check (estado_fin in ('con_fecha', 'sin_limite', 'desconocida')),
  fin_original    text,
  url_imagen      text check (url_imagen like 'https://www.gamerpower.com/%'),
  enlace          text not null check (enlace like 'https://www.gamerpower.com/%'),
  recolectado_en  timestamptz not null,
  retirado_en     timestamptz,
  -- hay fecha de fin si y solo si el estado es con_fecha
  check ((estado_fin = 'con_fecha') = (fin is not null)),
  check (fin_original is null or estado_fin = 'desconocida')
);

-- 2. Permisos de la Data API: se quita todo y se da solo lo necesario
grant usage on schema public to anon, service_role;
revoke all on table public.juegos from anon, authenticated, service_role;
grant select on table public.juegos to anon;                          -- la web
grant select, insert, update on table public.juegos to service_role;  -- el recolector

-- 3. RLS: la web solo ve juegos vigentes y no retirados
alter table public.juegos enable row level security;

drop policy if exists "leer juegos vigentes" on public.juegos;
create policy "leer juegos vigentes" on public.juegos
  for select to anon
  using (retirado_en is null and (fin is null or fin > now()));

-- 4. Guardado todo o nada: inserta o actualiza, y marca los que ya no llegan
create or replace function public.guardar_juegos(lista jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  total integer;
begin
  if lista is null or jsonb_typeof(lista) <> 'array' or jsonb_array_length(lista) = 0 then
    raise exception 'La lista de juegos está vacía';
  end if;

  insert into public.juegos (
    id, nombre, tienda, solo_movil, precio_anterior, inicio, fin,
    estado_fin, fin_original, url_imagen, enlace, recolectado_en
  )
  select
    id, nombre, tienda, solo_movil, precio_anterior, inicio, fin,
    estado_fin, fin_original, url_imagen, enlace, recolectado_en
  from jsonb_populate_recordset(null::public.juegos, lista)
  on conflict (id) do update set
    nombre = excluded.nombre,
    tienda = excluded.tienda,
    solo_movil = excluded.solo_movil,
    precio_anterior = excluded.precio_anterior,
    inicio = excluded.inicio,
    fin = excluded.fin,
    estado_fin = excluded.estado_fin,
    fin_original = excluded.fin_original,
    url_imagen = excluded.url_imagen,
    enlace = excluded.enlace,
    recolectado_en = excluded.recolectado_en,
    retirado_en = null;

  get diagnostics total = row_count;

  update public.juegos
  set retirado_en = now()
  where retirado_en is null
    and id not in (select (elemento ->> 'id')::bigint from jsonb_array_elements(lista) as elemento);

  return total;
end;
$$;

-- Por defecto cualquiera puede ejecutar una función: se limita al recolector
revoke all on function public.guardar_juegos(jsonb) from public, anon, authenticated;
grant execute on function public.guardar_juegos(jsonb) to service_role;
