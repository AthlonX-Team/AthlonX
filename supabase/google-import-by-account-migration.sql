-- Google Calendar → AthlonX: un evento creado en el calendario "AthlonX" de Google entra según el tipo de cuenta conectada.
-- Persona: actividad personal "Otro" (límite mensual de su plan).
-- Equipo: evento del equipo tipo "Otro" para todo el equipo (límite de eventos del plan del equipo).
-- Organización: evento de la organización tipo "Otro" (límite de eventos del plan de la organización).
-- Si no cabe en el límite, queda ignorado y no se muestra en AthlonX. Idempotente.

create or replace function public.google_import_event(p_user uuid, p_google_id text, p_title text, p_description text, p_location text,
  p_starts timestamptz, p_ends timestamptz, p_all_day boolean, p_repeat text, p_repeat_until timestamptz, p_hash text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_account text := coalesce((select u.raw_user_meta_data ->> 'account_type' from auth.users u where u.id = p_user), 'persona');
  v_title text := coalesce(nullif(trim(p_title), ''), 'Evento de Google');
  v_desc text := nullif(trim(coalesce(p_description, '')), '');
  v_loc text := nullif(trim(coalesce(p_location, '')), '');
  v_repeat text := coalesce(p_repeat, 'none');
  v_until timestamptz := case when coalesce(p_repeat, 'none') = 'none' then null else p_repeat_until end;
  v_team uuid;
  v_org uuid;
  v_limit integer;
  v_used integer;
  v_type uuid;
  v_id uuid;
  v_source text;
begin
  if exists (select 1 from public.google_event_links l where l.user_id = p_user and l.google_event_id = p_google_id) then
    return null;
  end if;

  begin
    if v_account = 'equipo' then
      select t.id into v_team from public.teams t where t.created_by = p_user order by t.created_at limit 1;
      if v_team is null then raise exception 'sin equipo'; end if;
      -- El límite de eventos del plan lo aplica el disparador de la tabla (si no cabe, falla y queda ignorado).
      insert into public.team_calendar_events (team_id, created_by, event_type, title, description, location, starts_at, ends_at, all_day,
        repeat_rule, repeat_until, reminder_minutes, audience, audience_user_ids)
      values (v_team, p_user, 'other', v_title, v_desc, v_loc, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240], 'team', '{}')
      returning id into v_id;
      v_source := 'team';
    elsif v_account = 'organizacion' then
      select o.id into v_org from public.organizations o where o.created_by = p_user order by o.created_at limit 1;
      if v_org is null then raise exception 'sin organización'; end if;
      insert into public.organization_calendar_events (organization_id, created_by, event_type, title, description, location, starts_at, ends_at,
        all_day, repeat_rule, repeat_until, reminder_minutes)
      values (v_org, p_user, 'other', v_title, v_desc, v_loc, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240])
      returning id into v_id;
      v_source := 'organization';
    else
      select p.personal_activity_monthly_limit into v_limit from public.plans p
      where p.code = coalesce((select ap.plan_code from public.account_plans ap where ap.account_type = 'persona' and ap.account_id = p_user
                               and (ap.ends_at is null or ap.ends_at > now())), 'libre');
      select count(*) into v_used from public.personal_activities x where x.user_id = p_user and x.created_at >= date_trunc('month', now());
      if v_limit is not null and v_used >= v_limit then raise exception 'límite del plan'; end if;
      select t.id into v_type from public.personal_event_types t where t.user_id = p_user and t.default_key = 'other' limit 1;
      insert into public.personal_activities (user_id, title, description, location, event_type, type_id, starts_at, ends_at, all_day,
        repeat_rule, repeat_until, reminder_minutes)
      values (p_user, v_title, v_desc, v_loc, 'other', v_type, p_starts, greatest(p_ends, p_starts), coalesce(p_all_day, false),
        v_repeat, v_until, array[240])
      returning id into v_id;
      v_source := 'personal';
    end if;
  exception when others then
    insert into public.google_event_links (user_id, google_event_id, kind, pushed_hash) values (p_user, p_google_id, 'ignored', p_hash)
    on conflict (user_id, google_event_id) do nothing;
    return null;
  end;

  insert into public.google_event_links (user_id, source, event_id, google_event_id, kind, pushed_hash)
  values (p_user, v_source, v_id, p_google_id, 'linked', p_hash);
  return v_id;
end;
$$;

revoke all on function public.google_import_event(uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text) from public, anon, authenticated;
grant execute on function public.google_import_event(uuid, text, text, text, text, timestamptz, timestamptz, boolean, text, timestamptz, text) to service_role;
