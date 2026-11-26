-- Textos de los planes de equipo: quitar lo que ya no se muestra en Finanzas (cajas, presupuesto, patrocinios, CSV)
-- y mencionar el cobro de cuotas con Yappy. Pedido por Edwin el 2026-11-26.
-- Reemplaza cada texto en su misma posición; los demás quedan igual. Idempotente: se puede volver a ejecutar.

update public.plans p
set features = (
  select jsonb_agg(
    case x.f
      when 'Finanzas: 30 movimientos al mes, cajas y cuotas' then 'Finanzas: 30 movimientos al mes y cuotas'
      when 'Finanzas: presupuesto, estadísticas, comprobantes y patrocinios' then 'Finanzas: estadísticas, comprobantes y cobro de cuotas con Yappy'
      when 'Reportes PDF y CSV con tu logotipo' then 'Reportes en PDF con tu logotipo'
      else x.f
    end order by x.ord)
  from jsonb_array_elements_text(p.features) with ordinality as x(f, ord)
)
where p.code in ('team_free', 'team_pro');
