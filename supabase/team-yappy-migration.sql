-- AthlonX: cobros con Yappy por equipo (Botón de Pago Yappy, nueva integración).
-- Cada equipo conecta su propio Yappy Comercial: el dinero va directo al equipo y AthlonX no lo recibe.
-- La clave secreta se cifra en el servidor (AES-GCM, clave PAYMENTS_ENCRYPTION_KEY en Cloudflare) antes de
-- guardarse; el navegador nunca la lee. Solo escribe el servidor con la clave de servicio.
-- Depende de: teams, plans, team_is_manager, team_finance_access. Idempotente.

create table if not exists public.team_yappy_accounts (
  team_id uuid primary key references public.teams(id) on delete cascade,
  merchant_id text not null check (char_length(merchant_id) between 1 and 100),
  secret_ciphertext text not null,
  secret_hint text not null check (char_length(secret_hint) <= 8),
  environment text not null default 'produccion' check (environment in ('produccion', 'pruebas')),
  verified_at timestamptz,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.team_yappy_accounts enable row level security;
revoke all on public.team_yappy_accounts from public, anon, authenticated;
-- Solo el servidor (clave de servicio) lee y escribe las credenciales.
grant select, insert, update, delete on public.team_yappy_accounts to service_role;

-- Estado de la conexión para Finanzas, sin la clave. Lo ven quienes ven las finanzas del equipo.
create or replace function public.team_yappy_status(p_team uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v public.team_yappy_accounts%rowtype;
begin
  if not public.team_finance_access(p_team) then
    raise exception 'No puedes ver las finanzas de este equipo.';
  end if;
  select * into v from public.team_yappy_accounts where team_id = p_team;
  if not found then
    return jsonb_build_object('connected', false, 'can_manage', public.team_is_manager(p_team));
  end if;
  return jsonb_build_object(
    'connected', true,
    'can_manage', public.team_is_manager(p_team),
    'merchant_id', v.merchant_id,
    'secret_hint', v.secret_hint,
    'environment', v.environment,
    'verified_at', v.verified_at
  );
end;
$$;

revoke all on function public.team_yappy_status(uuid) from public, anon;
grant execute on function public.team_yappy_status(uuid) to authenticated;

-- Cobros con Yappy desde Equipo Pro (y Élite, cuando se active).
update public.plans set feature_flags = feature_flags || '{"cobros_yappy": true}'::jsonb where code in ('team_pro', 'team_elite') and not (feature_flags ? 'cobros_yappy');
update public.plans set feature_flags = feature_flags || '{"cobros_yappy": false}'::jsonb where code = 'team_free' and not (feature_flags ? 'cobros_yappy');
