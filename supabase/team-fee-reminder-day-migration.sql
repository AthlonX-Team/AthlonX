-- Recordatorio de cuota: cada equipo elige el día del mes en que sale (1 a 28, para que exista en todos los meses).
-- Antes el día 5 estaba fijo dentro de team_send_fee_reminders.
-- También corrige el guardado: el interruptor actualizaba `teams` directo y la única política de UPDATE es para
-- administradores de organización, así que en un equipo sin organización no se guardaba (0 filas, sin error).
-- Ahora se guarda con team_set_fee_reminders, que exige acceso a finanzas (propietario, directivos o tesoreros).
-- Depende de: teams.fee_reminders_enabled, team_finance_access(uuid), team_fee_payments, team_fee_reminders_sent.
-- Idempotente: se puede volver a ejecutar.

alter table public.teams add column if not exists fee_reminder_day smallint not null default 5;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'teams_fee_reminder_day_check') then
    alter table public.teams add constraint teams_fee_reminder_day_check check (fee_reminder_day between 1 and 28);
  end if;
end $$;

create or replace function public.team_set_fee_reminders(p_team uuid, p_enabled boolean, p_day integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Debes iniciar sesión.'; end if;
  if not public.team_finance_access(p_team) then raise exception 'Solo quien administra las finanzas del equipo puede cambiar el recordatorio.'; end if;
  if p_day is null or p_day < 1 or p_day > 28 then raise exception 'Elige un día entre el 1 y el 28.'; end if;
  update public.teams set fee_reminders_enabled = coalesce(p_enabled, fee_reminders_enabled), fee_reminder_day = p_day where id = p_team;
end;
$$;

revoke all on function public.team_set_fee_reminders(uuid, boolean, integer) from public, anon;
grant execute on function public.team_set_fee_reminders(uuid, boolean, integer) to authenticated;

-- Envío diario (pg_cron, 14:00 UTC = 9:00 de Panamá): cada equipo a partir de su día. Un aviso por jugador y mes.
create or replace function public.team_send_fee_reminders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_month date := date_trunc('month', current_date)::date;
  v_day integer := extract(day from current_date)::integer;
  n integer := 0;
begin
  with due as (
    select p.team_id, p.user_id, t.name from public.team_fee_payments p
    join public.teams t on t.id = p.team_id and t.fee_reminders_enabled and v_day >= t.fee_reminder_day
    where p.month = v_month and p.status = 'pendiente'
  ), sent as (
    insert into public.team_fee_reminders_sent (team_id, user_id, month)
    select d.team_id, d.user_id, v_month from due d
    on conflict do nothing
    returning team_id, user_id
  )
  insert into public.user_notifications (recipient_user_id, title, body)
  select s.user_id, 'Cuota pendiente', 'Tu cuota de ' || to_char(v_month, 'TMMonth') || ' en ' || t.name || ' está pendiente.'
  from sent s join public.teams t on t.id = s.team_id;
  get diagnostics n = row_count;
  return n;
end;
$$;

revoke all on function public.team_send_fee_reminders() from public, anon, authenticated;
