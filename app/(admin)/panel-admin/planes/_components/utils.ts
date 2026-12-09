'use client'

import { Draft, Group, Plan } from './types'

export const groups: Array<{ id: Group; label: string }> = [
  { id: 'persona', label: 'Para ti' },
  { id: 'equipo', label: 'Para tu equipo' },
  { id: 'organizacion', label: 'Para tu organización' },
  { id: 'grupo', label: 'AX Club' },
]

// Nombres legibles de las funciones (flags) y los límites del catálogo.
export const flagLabels: Record<string, string> = {
  calendario_pro: 'Calendario Pro: sincronización, sin límites y recordatorios personalizados',
  atleta_pro: 'Herramientas de atleta: historial y comparar años',
  entrenador_pro: 'Herramientas de entrenador: formaciones, anuncios y más equipos',
  reportes: 'Reportes en PDF y CSV',
  logo_reportes: 'Logotipo propio en reportes',
  patrocinios: 'Patrocinios',
  planes_grupo: 'Planes de grupo',
  participantes: 'Participantes',
  vista_equipos: 'Vista de todos los equipos',
  sincronizacion: 'Sincronización con Google Calendar',
  repetir_eventos: 'Repetir eventos',
  torneos_oficiales: 'Torneos oficiales',
  asistencia_equipos: 'Asistencia por equipo',
  auditoria: 'Registro de cambios (auditoría)',
  comprobantes: 'Comprobantes',
  costo_jugador: 'Costo por jugador',
  permisos_evento: 'Permisos de edición por evento',
  pasar_lista: 'Pasar lista (asistencia real)',
  categorias_propias: 'Categorías propias',
  cuota_por_division: 'Cuota por división',
  alertas_presupuesto: 'Alertas de presupuesto',
  comparar_temporadas: 'Comparar años y años anteriores',
  comparativa_finanzas: 'Comparativa de finanzas',
  estadisticas_finanzas: 'Estadísticas de finanzas',
}
export const limitLabels: Record<string, string> = {
  equipos_entrenador: 'Equipos a cargo como entrenador',
  eventos_equipo_mes: 'Eventos de equipo al mes (entrenador)',
  recordatorios_evento: 'Recordatorios por evento',
  eventos_mes: 'Eventos al mes',
  eventos_repetidos: 'Eventos repetidos',
  equipos_propios: 'Equipos propios',
  equipos_afiliados: 'Equipos afiliados',
  torneos_rapidos: 'Torneos rápidos activos',
  torneos_oficiales: 'Torneos oficiales',
  directivos_staff: 'Directivos y staff',
  tesoreros: 'Tesoreros',
  divisiones: 'Divisiones',
  presupuestos: 'Presupuestos',
  cuerpo_tecnico: 'Cuerpo técnico y directiva',
  historial_meses: 'Meses de historial',
  jugadores_cuota: 'Jugadores con cuota',
  movimientos_mes: 'Movimientos al mes',
  equipos_por_torneo: 'Equipos por torneo',
  jugadores_division: 'Jugadores por división',
}
export function toDraft(plan: Plan): Draft {
  return {
    code: plan.code,
    accountType: plan.account_type,
    name: plan.name,
    tagline: plan.tagline ?? '',
    includes: plan.includes_plan ?? '',
    kind: plan.kind,
    monthly: String(plan.monthly_price),
    pricePending: plan.price_pending,
    annualEnabled: plan.annual_enabled,
    annual: plan.annual_price === null ? '' : String(plan.annual_price),
    seats: String(plan.seats),
    limit: plan.personal_activity_monthly_limit === null ? '' : String(plan.personal_activity_monthly_limit),
    features: plan.features.join('\n'),
    active: plan.is_active,
    sort: String(plan.sort_order),
    limits: Object.fromEntries(Object.entries(plan.limits ?? {}).map(([key, value]) => [key, value === null ? '' : String(value)])),
    flags: { ...(plan.feature_flags ?? {}) },
  }
}
