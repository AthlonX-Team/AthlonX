-- Participantes se oculta (Edwin, 2026-11-26): las personas de la organización están en Organización y las de
-- cada equipo en su perfil. Se quita la línea del plan para no prometerla. Idempotente.
update public.plans p set features = coalesce((
  select jsonb_agg(x.f order by x.ord) from jsonb_array_elements(p.features) with ordinality as x(f, ord)
  where x.f #>> '{}' <> 'Lista de participantes'
), '[]'::jsonb)
where p.features @> '["Lista de participantes"]'::jsonb;
