-- Reloj del recolector. El cron de GitHub se atrasa y omite turnos, así que
-- Supabase lanza el mismo flujo con workflow_dispatch.
-- Antes: guardar en Vault el token de GitHub con el nombre github_token_recolector.
-- Se puede ejecutar más de una vez: las tareas con el mismo nombre se reemplazan.

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Esquema que la API no publica: la web no puede llamar la función
create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create or replace function privado.lanzar_recolector()
returns bigint
language plpgsql
security invoker
set search_path = ''
as $$
declare
  token text;
begin
  -- El token se lee cifrado de Vault: no está escrito en este archivo
  select btrim(decrypted_secret, E' \t\r\n') into token
  from vault.decrypted_secrets
  where name = 'github_token_recolector';

  if token is null or token = '' then
    raise exception 'Falta el secreto github_token_recolector en Vault';
  end if;

  -- La petición sale al terminar la transacción; la respuesta queda en net._http_response
  return net.http_post(
    url := 'https://api.github.com/repos/AliabPinto/gamefree-store/actions/workflows/recolector.yml/dispatches',
    body := jsonb_build_object('ref', 'main'),
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || token,
      'Accept', 'application/vnd.github+json',
      'X-GitHub-Api-Version', '2022-11-28',
      'Content-Type', 'application/json',
      'User-Agent', 'gamefree-cron'
    ),
    timeout_milliseconds := 10000
  );
end;
$$;

revoke all on function privado.lanzar_recolector() from public, anon, authenticated;

-- Horas en UTC. Cada 3 horas, y dos repasos después del cambio de juegos de Epic
select cron.schedule('recolector-cada-3h', '5 */3 * * *', 'select privado.lanzar_recolector()');
select cron.schedule('recolector-epic', '5 16,17 * * *', 'select privado.lanzar_recolector()');
