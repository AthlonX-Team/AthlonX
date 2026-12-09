import { normalizeDivisionName } from '../_lib/tournament-utils'
import type { TournamentPayload } from '../_lib/types'

type TeamMetadataRow = { id: string; is_official: boolean; contact_phone: string | null; temporary_tournament_id: string | null }

// Une los datos de contacto y oficialidad de cada equipo, descarta equipos temporales repetidos
// y marca el torneo como rápido cuando la cuenta creadora lo es.
export function normalizeTournamentPayload(payload: TournamentPayload, tournamentTeamMetadata: TeamMetadataRow[], ownerIsQuick: boolean | undefined): TournamentPayload {
  const teamMetadataById = new Map(
    tournamentTeamMetadata.map((team) => [
      team.id,
      {
        is_official: team.is_official,
        contact_phone: team.contact_phone,
        temporary_tournament_id: team.temporary_tournament_id,
      },
    ])
  )
  // Evita mostrar varias veces el mismo equipo temporal creado por reintentos anteriores.
  const temporaryTeamKeys = new Set<string>()
  const deduplicatedTeams = (payload.teams ?? []).filter((team) => {
    if (team.is_official) return true
    const key = `${normalizeDivisionName(team.name)}|${team.division_id}`
    if (temporaryTeamKeys.has(key)) return false
    temporaryTeamKeys.add(key)
    return true
  })
  const normalizedTeams = deduplicatedTeams.map((team) => ({
    ...team,
    is_official: teamMetadataById.get(team.id)?.is_official ?? team.is_official ?? true,
    contact_phone: teamMetadataById.get(team.id)?.contact_phone ?? team.contact_phone ?? null,
    temporary_tournament_id: teamMetadataById.get(team.id)?.temporary_tournament_id ?? null,
  }))
  const tournamentWithQuickFlag = payload.tournament
    ? {
        ...payload.tournament,
        is_quick: Boolean(ownerIsQuick ?? payload.tournament.is_quick),
      }
    : null
  const normalizedPayload: TournamentPayload = {
    ...payload,
    tournament: tournamentWithQuickFlag,
    teams: normalizedTeams,
  }
  return normalizedPayload
}
