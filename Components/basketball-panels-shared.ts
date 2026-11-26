import { BasketballBracketMatch, BasketballEventType, BasketballMatch, BasketballSettings, BasketballStage, BasketballTeam } from '../lib/basketball'

export type Player = { player_id: string; full_name: string; is_substitute: boolean }
export type Team = BasketballTeam & { roster: Player[] }
export type Game = BasketballMatch & { fixture_id: string }
export type MatchEvent = {
  id: string
  match_id: string
  team_id: string
  player_id: string | null
  event_type: BasketballEventType
  points: number
  is_corrected: boolean
  correction_reason?: string
  match_second: number
}
export type Lineup = { fixture_id: string; team_id: string; player_id: string; is_substitute: boolean }
export type Data = {
  settings: BasketballSettings
  can_manage: boolean
  // Creador o staff con permiso de árbitro vigente (get_basketball_tournament).
  can_run_matches?: boolean
  teams: Team[]
  matches: Game[]
  stages: BasketballStage[]
  bracket: BasketballBracketMatch[]
  events: MatchEvent[]
  lineups: Lineup[]
}
export type Run = (name: string, args: Record<string, unknown>) => Promise<boolean>
export type Section = 'resumen' | 'equipos' | 'llaves' | 'fixtures' | 'partidos' | 'tablas' | 'general'

export const panel = 'mt-6 rounded-xl border border-[#29485d] bg-[#0b1d2c] p-5 sm:p-6'
export const input = 'mt-2 w-full rounded-lg border border-[#31556b] bg-[#07131e] px-3 py-3 text-sm text-white outline-none focus:border-[#b4ff45]'
export const button = 'cursor-pointer rounded-lg bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-40'
export const secondary = 'cursor-pointer rounded-lg border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 disabled:cursor-not-allowed disabled:opacity-40'
export const eventLabels: Record<BasketballEventType, string> = {
  basket_inside: 'Dentro del arco · +1',
  basket_outside: 'Fuera del arco · +2',
  basket_free_throw: 'Tiro libre · +1',
  basket_foul: 'Falta manual',
}
// La base puede no tener closes_at o venue si la migración de configuración no está completa.
export const clock = (value?: string | null) => (value ?? '').slice(0, 5)
