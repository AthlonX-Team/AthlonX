-- Planes vigentes para la revisión previa al lanzamiento. Idempotente.
-- Persona: Free, Atleta Pro y Entrenador Pro (el Pro se compra por rol). Equipo: Free y Equipo Pro.
-- Organización: solo Free por ahora. Pro Completo no se vende; sus cuentas se eliminan al lanzar.

update public.plans set monthly_price = 5.00, price_pending = false
where code in ('atleta_pro', 'entrenador_pro', 'team_pro');

update public.plans set is_active = false
where code in ('pro', 'elite', 'pro_completo', 'club_pro', 'club_elite', 'team_elite', 'org_pro', 'org_elite');
