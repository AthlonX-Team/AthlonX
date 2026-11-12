-- Los avisos de actividad del equipo llevan al calendario, para que tocarlos lleve a la actividad.
-- Antes no tenían enlace y tocarlos no llevaba a ningún sitio.

create or replace function public.notify_team_calendar_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $function$
declare
  team_name text;
  notification_title text;
  notification_body text;
  changes text;
begin
  select name into team_name from public.teams where id = new.team_id;
  if tg_op = 'INSERT' then
    notification_title := 'Nueva actividad del equipo';
    notification_body := coalesce(team_name, 'Tu equipo') || ' agregó "' || new.title || '" a su calendario: '
      || public.calendar_fmt_day(new.starts_at) || ', ' || public.calendar_fmt_time(new.starts_at) || '.';
  else
    changes := public.calendar_change_summary(old.title, new.title, old.starts_at, new.starts_at, old.ends_at, new.ends_at,
      old.location, new.location, old.description, new.description, old.event_type::text, new.event_type::text,
      old.repeat_rule, new.repeat_rule, old.repeat_until, new.repeat_until);
    if changes is null then return new; end if;
    notification_title := 'Actividad del equipo modificada';
    notification_body := coalesce(team_name, 'Tu equipo') || ' cambió "' || new.title || '": ' || changes || '.';
  end if;

  insert into public.user_notifications (recipient_user_id, title, body, link)
  select r.user_id, notification_title, notification_body, '/calendario'
  from public.calendar_team_event_recipients(new.team_id, new.audience, new.division_id, new.audience_user_ids) r
  where r.user_id is distinct from auth.uid();
  return new;
end;
$function$;
