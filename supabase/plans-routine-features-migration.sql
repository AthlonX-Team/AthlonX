-- AthlonX: las funciones de Free y Atleta Pro muestran los límites de rutinas (pedido por Edwin el 2026-11-19).
-- Los números salen de athlete_training_limits(): Free 3 rutinas / 6 ejercicios / 10 propios; Pro 50 / 50 / 300.
-- Idempotente: solo agrega cada texto si falta.
update public.plans
set features = features || '["3 rutinas de gimnasio, de hasta 6 ejercicios", "10 ejercicios propios"]'::jsonb
where code = 'libre' and not features ? '10 ejercicios propios';

update public.plans
set features = features || '["Hasta 50 rutinas, de hasta 50 ejercicios", "Hasta 300 ejercicios propios"]'::jsonb
where code = 'atleta_pro' and not features ? 'Hasta 300 ejercicios propios';
