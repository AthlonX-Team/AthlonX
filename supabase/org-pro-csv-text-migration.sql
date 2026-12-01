-- El CSV se quitó de los reportes de organización (Edwin, 2026-12-01): el texto del Pro ya no lo menciona. Idempotente.
update public.plans p set features = (
  select jsonb_agg(case x.f when 'Reportes PDF y CSV' then 'Reportes en PDF' else x.f end order by x.ord)
  from jsonb_array_elements_text(p.features) with ordinality as x(f, ord)
) where p.code = 'org_pro';
