-- Ofertas con descuento (de CheapShark). Sin historial: solo las vigentes.
-- Se pega completo en el SQL Editor de Supabase, ANTES del push.
-- No toca la tabla de juegos y se puede ejecutar más de una vez.

begin;

create table if not exists public.ofertas (
  id             text primary key,        -- dealID de CheapShark
  tienda         text not null check (tienda in ('Steam', 'GOG', 'Epic')),
  titulo         text not null check (titulo <> ''),
  precio         numeric(10,2) not null check (precio > 0),
  precio_normal  numeric(10,2) not null check (precio_normal > precio),
  descuento      smallint not null check (descuento between 70 and 99),
  url_imagen     text check (url_imagen like 'https://%'),
  enlace         text not null check (enlace like 'https://www.cheapshark.com/redirect?dealID=%'),
  recolectado_en timestamptz not null
);

revoke all on table public.ofertas from anon, authenticated, service_role;
grant select on table public.ofertas to anon;                          -- la web
grant select, insert, delete on table public.ofertas to service_role;  -- el recolector

-- La web solo ve ofertas recientes: si el recolector deja de correr, desaparecen solas
alter table public.ofertas enable row level security;

drop policy if exists "leer ofertas recientes" on public.ofertas;
create policy "leer ofertas recientes" on public.ofertas
  for select to anon
  using (recolectado_en > now() - interval '12 hours');

-- Reemplaza todo en una sola operación. Una lista vacía deja la tabla vacía.
create or replace function public.reemplazar_ofertas(lista jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  total integer;
begin
  if lista is null or jsonb_typeof(lista) <> 'array' then
    raise exception 'Se esperaba una lista de ofertas';
  end if;

  delete from public.ofertas where true;
  insert into public.ofertas
  select * from jsonb_populate_recordset(null::public.ofertas, lista);

  get diagnostics total = row_count;
  return total;
end;
$$;

revoke all on function public.reemplazar_ofertas(jsonb) from public, anon, authenticated;
grant execute on function public.reemplazar_ofertas(jsonb) to service_role;

commit;

-- Para que la Data API vea la tabla de inmediato
notify pgrst, 'reload schema';
