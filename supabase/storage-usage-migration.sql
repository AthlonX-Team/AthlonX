-- Consumo de almacenamiento, para la sección «Almacenamiento» del panel.
-- Supabase se mide en caliente (tamaño de la base y de storage.objects).
-- Cloudflare R2 no se puede consultar sin un token de facturación, así que
-- registramos cada subida en una tabla propia y sumamos desde ahí. De paso
-- eso permite ver el consumo por equipo, que la API de Cloudflare no da.

create table if not exists public.storage_uploads (
  id uuid primary key default gen_random_uuid(),
  bucket text not null check (bucket in ('public', 'private', 'catalog')),
  path text not null,
  bytes bigint not null check (bytes >= 0),
  content_type text,
  team_id uuid references public.teams(id) on delete set null,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index if not exists storage_uploads_bucket_path_idx on public.storage_uploads (bucket, path);
create index if not exists storage_uploads_team_idx on public.storage_uploads (team_id) where deleted_at is null;

alter table public.storage_uploads enable row level security;

-- Cada quien registra lo que sube; el panel lee por función, no por política.
drop policy if exists storage_uploads_insert_own on public.storage_uploads;
create policy storage_uploads_insert_own on public.storage_uploads
  for insert to authenticated with check (owner_id = auth.uid());

drop policy if exists storage_uploads_select_own on public.storage_uploads;
create policy storage_uploads_select_own on public.storage_uploads
  for select to authenticated using (owner_id = auth.uid());

drop policy if exists storage_uploads_delete_own on public.storage_uploads;
create policy storage_uploads_delete_own on public.storage_uploads
  for delete to authenticated using (owner_id = auth.uid());

-- Las imágenes de perfil y los escudos se guardan siempre en la misma ruta, así que
-- al reemplazarlos el registro se actualiza en vez de insertarse. Puede actualizarlo
-- quien lo subió o quien tenga permiso para escribir esa imagen (un escudo lo puede
-- cambiar más de una persona del equipo).
drop policy if exists storage_uploads_update_own on public.storage_uploads;
create policy storage_uploads_update_own on public.storage_uploads
  for update to authenticated
  using (owner_id = auth.uid() or public.can_upload_profile_image(path))
  with check (owner_id = auth.uid());

-- Marca un archivo como borrado para que deje de contar.
create or replace function public.storage_upload_removed(p_bucket text, p_path text)
returns void
language sql
security definer
set search_path = public
as $$
  update public.storage_uploads set deleted_at = now()
  where bucket = p_bucket and path = p_path and deleted_at is null
    and (owner_id = auth.uid() or public.platform_has('estadisticas'));
$$;
revoke all on function public.storage_upload_removed(text, text) from public, anon;
grant execute on function public.storage_upload_removed(text, text) to authenticated;

-- Resumen para el panel. Solo el personal con permiso de estadísticas.
-- Los límites están en el código de la función para que el panel diga si se excede.
create or replace function public.platform_storage_usage()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_db bigint;
  v_sb_bytes bigint;
  v_sb_count bigint;
  v_r2_bytes bigint;
  v_r2_count bigint;
  -- Límites del plan gratuito, en bytes. El cast a bigint es necesario: sin él
  -- Postgres multiplica en enteros de 32 bits y 10 GB desborda.
  v_lim_db bigint := 500::bigint * 1024 * 1024;
  v_lim_sb bigint := 1024::bigint * 1024 * 1024;
  v_lim_r2 bigint := 10::bigint * 1024 * 1024 * 1024;
begin
  if not public.platform_has('estadisticas') then
    raise exception 'Sin permiso para ver el almacenamiento.';
  end if;

  select pg_database_size(current_database()) into v_db;
  select coalesce(sum((metadata ->> 'size')::bigint), 0), count(*) into v_sb_bytes, v_sb_count from storage.objects;
  select coalesce(sum(bytes), 0), count(*) into v_r2_bytes, v_r2_count from public.storage_uploads where deleted_at is null;

  return jsonb_build_object(
    'generado', now(),
    'supabase', jsonb_build_object(
      'base_bytes', v_db,
      'base_limite', v_lim_db,
      'base_excede', v_db > v_lim_db,
      'archivos_bytes', v_sb_bytes,
      'archivos_limite', v_lim_sb,
      'archivos_excede', v_sb_bytes > v_lim_sb,
      'archivos_cantidad', v_sb_count,
      'por_bucket', coalesce((
        select jsonb_agg(jsonb_build_object('bucket', bucket_id, 'bytes', b, 'cantidad', c) order by b desc)
        from (select bucket_id, coalesce(sum((metadata ->> 'size')::bigint), 0) as b, count(*) as c
              from storage.objects group by bucket_id) s), '[]'::jsonb)
    ),
    'cloudflare', jsonb_build_object(
      'bytes', v_r2_bytes,
      'limite', v_lim_r2,
      'excede', v_r2_bytes > v_lim_r2,
      'cantidad', v_r2_count,
      'por_bucket', coalesce((
        select jsonb_agg(jsonb_build_object('bucket', bucket, 'bytes', b, 'cantidad', c) order by b desc)
        from (select bucket, sum(bytes) as b, count(*) as c
              from public.storage_uploads where deleted_at is null group by bucket) s), '[]'::jsonb),
      'por_equipo', coalesce((
        select jsonb_agg(jsonb_build_object('equipo', nombre, 'bytes', b, 'cantidad', c) order by b desc)
        from (select coalesce(t.name, 'Sin equipo') as nombre, sum(u.bytes) as b, count(*) as c
              from public.storage_uploads u left join public.teams t on t.id = u.team_id
              where u.deleted_at is null group by coalesce(t.name, 'Sin equipo')
              order by sum(u.bytes) desc limit 15) s), '[]'::jsonb)
    )
  );
end;
$$;
revoke all on function public.platform_storage_usage() from public, anon;
grant execute on function public.platform_storage_usage() to authenticated;
