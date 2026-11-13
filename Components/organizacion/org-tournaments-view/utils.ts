'use client'

import { OrgTournament } from './tournament-row';

export const statusLabels: Record<string, string> = { draft: 'Borrador', published: 'En curso', finished: 'Finalizado' }
export const formatLabels: Record<string, string> = { league_playoffs: 'Liga con fases', round_robin: 'Liga, todos contra todos', knockout: 'Eliminación directa' }
export const isLeague = (t: OrgTournament) => t.competition_format === 'league_playoffs' || t.competition_format === 'round_robin'
