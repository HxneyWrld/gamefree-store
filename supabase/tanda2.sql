-- Tanda 2, parte 1: recordar qué juegos ya se avisaron por Telegram.
-- Se pega completo en el SQL Editor de Supabase, DESPUÉS de tanda1.sql y ANTES del push.
-- No rompe el recolector actual y se puede ejecutar más de una vez.

do $$
begin
  -- Solo la primera vez: si la columna ya existe, no se vuelve a marcar nada
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'juegos' and column_name = 'avisado_en'
  ) then
    alter table public.juegos add column avisado_en timestamptz; -- vacío = falta avisar
    update public.juegos set avisado_en = now();                 -- los que ya estaban no se avisan
  end if;
end;
$$;

-- Para que la Data API vea la columna de inmediato
notify pgrst, 'reload schema';
