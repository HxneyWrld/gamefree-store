-- Fecha de fin confirmada con la tienda (por ahora, Epic).
-- Se pega completo en el SQL Editor de Supabase, DESPUÉS de tanda2.sql y ANTES del push.
-- No rompe el recolector actual y se puede ejecutar más de una vez.

begin;

alter table public.juegos add column if not exists fin_verificada boolean not null default false;

-- Misma función de tanda1.sql. "create or replace" conserva los permisos.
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
    estado_fin, fin_original, url_imagen, enlace, recolectado_en, descripcion, instrucciones, fin_verificada
  )
  select
    id, nombre, tienda, solo_movil, precio_anterior, inicio, fin,
    estado_fin, fin_original, url_imagen, enlace, recolectado_en, descripcion, instrucciones,
    coalesce(fin_verificada, false) -- un recolector sin este campo manda vacío
  from jsonb_populate_recordset(null::public.juegos, lista)
  on conflict (id) do update set
    nombre = excluded.nombre,
    tienda = excluded.tienda,
    solo_movil = excluded.solo_movil,
    precio_anterior = excluded.precio_anterior,
    inicio = excluded.inicio,
    -- una fecha confirmada no la pisa una sin confirmar (por ejemplo, si Epic no respondió)
    fin = case when actual.fin_verificada and not excluded.fin_verificada then actual.fin else excluded.fin end,
    estado_fin = case when actual.fin_verificada and not excluded.fin_verificada then actual.estado_fin else excluded.estado_fin end,
    fin_original = case when actual.fin_verificada and not excluded.fin_verificada then actual.fin_original else excluded.fin_original end,
    fin_verificada = actual.fin_verificada or excluded.fin_verificada,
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

-- Para que la Data API vea la columna de inmediato
notify pgrst, 'reload schema';
