-- Recordatorio de cuota (Edwin, 2026-12-01): llega a todos los jugadores activos del equipo que no han pagado
-- ni están exonerados en el mes, aunque el tesorero no los haya marcado. Si ya pagaron, no reciben nada.
-- Un aviso por jugador y mes, desde el día que el equipo eligió. Depende de teams.fee_reminder_day,
-- team_fee_payments, team_fee_reminders_sent, user_notifications. Idempotente.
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
    select distinct m.team_id, m.user_id, t.name
    from public.team_user_memberships m
    join public.teams t on t.id = m.team_id and t.fee_reminders_enabled and v_day >= t.fee_reminder_day
    where m.role = 'atleta' and m.status = 'active' and m.user_id is not null
      and not exists (
        select 1 from public.team_fee_payments p
        where p.team_id = m.team_id and p.user_id = m.user_id and p.month = v_month and p.status in ('pagado', 'exento')
      )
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
