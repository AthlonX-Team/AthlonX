-- AthlonX: quitar Outlook de las funciones de los planes. Solo existe la sincronización con Google Calendar
-- (pedido por Edwin el 2026-11-19: no se muestra lo que no tenemos). Idempotente.
update public.plans
set features = (
  select jsonb_agg(case when f.value #>> '{}' ilike '%outlook%' then to_jsonb('Sincronización con Google Calendar'::text) else f.value end order by f.ord)
  from jsonb_array_elements(features) with ordinality as f(value, ord)
)
where features::text ilike '%outlook%';
