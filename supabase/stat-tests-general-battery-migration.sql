-- Batería de tests generales (cualquier deporte). Idempotente.
-- Fuerza: 3 tests obligatorios por repeticiones. Velocidad: sprint 30 m. Quita el 1RM y el sprint de 20 m
-- del catálogo general, solo si no tienen resultados registrados.

delete from public.stat_tests t
where t.team_id is null
  and t.slug in ('fuerza-1rm-sentadilla', 'velocidad-sprint-20m')
  and not exists (select 1 from public.stat_test_results r where r.test_id = t.id);

insert into public.stat_tests (slug, team_id, nombre, atributo, unidad, mejor_si, deporte, protocolo)
select v.slug, null, v.nombre, v.atributo, v.unidad, v.mejor_si, 'general', v.protocolo
from (values
  ('fuerza-flexiones-1min', 'Fuerza: flexiones de brazos en 1 min', 'fuerza', 'repeticiones', 'mayor', 'Máximo de flexiones válidas en 1 minuto, con pecho y codos a la altura indicada.'),
  ('fuerza-sentadillas-1min', 'Fuerza: sentadillas en 1 min', 'fuerza', 'repeticiones', 'mayor', 'Máximo de sentadillas válidas en 1 minuto, sin peso.'),
  ('fuerza-abdominales-1min', 'Fuerza: abdominales en 1 min', 'fuerza', 'repeticiones', 'mayor', 'Máximo de abdominales válidos en 1 minuto, con rodillas flexionadas.'),
  ('velocidad-sprint-30m', 'Velocidad: sprint 30 m', 'velocidad', 's', 'menor', 'Sprint de 30 metros desde parado, con cronómetro (milésimas).')
) as v(slug, nombre, atributo, unidad, mejor_si, protocolo)
where not exists (select 1 from public.stat_tests t where t.slug = v.slug and t.team_id is null);
