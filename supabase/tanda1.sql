-- Tanda 1: descripción e instrucciones de cada juego.
-- Se pega completo en el SQL Editor de Supabase, DESPUÉS de esquema.sql.
-- No rompe el recolector anterior y se puede ejecutar más de una vez.

begin;

alter table public.juegos add column if not exists descripcion text;
alter table public.juegos add column if not exists instrucciones text;

-- Misma función de antes, con las dos columnas nuevas.
-- "create or replace" conserva los permisos: solo la ejecuta el recolector.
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

  insert into public.juegos as actual (
    id, nombre, tienda, solo_movil, precio_anterior, inicio, fin,
    estado_fin, fin_original, url_imagen, enlace, recolectado_en, descripcion, instrucciones
  )
  select
    id, nombre, tienda, solo_movil, precio_anterior, inicio, fin,
    estado_fin, fin_original, url_imagen, enlace, recolectado_en, descripcion, instrucciones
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
    -- un recolector sin estos campos no borra los que ya había
    descripcion = coalesce(excluded.descripcion, actual.descripcion),
    instrucciones = coalesce(excluded.instrucciones, actual.instrucciones),
    retirado_en = null;

  get diagnostics total = row_count;

  update public.juegos
  set retirado_en = now()
  where retirado_en is null
    and id not in (select (elemento ->> 'id')::bigint from jsonb_array_elements(lista) as elemento);

  return total;
end;
$$;

commit;

-- Para que la Data API vea las columnas de inmediato
notify pgrst, 'reload schema';
