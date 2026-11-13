import { supabase } from '../../../../../../lib/supabase'
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { useFixtureListState } from '../_hooks/use-fixture-list-state'
import type { createFixtureDerived } from './fixture-list-derived'

export function createFixtureRecessActions(ctx: ReturnType<typeof useFixtureListState> & ReturnType<typeof createFixtureDerived>) {
  const { fixtureRecords, message, newMatch, setAddingDate, setDraftRecesses, setMessage, setNewMatch, tournament, teams, matches } = ctx

  function addRecess(date: number) {
    setDraftRecesses((current) => ({
      ...current,
      [String(date)]: [...(current[String(date)] || normalizeFixtureRecesses([], `date-${date}`)), { id: `${date}-recess-${Date.now()}`, time: null }],
    }))
  }

  function removeRecess(date: number, recessId: string) {
    setDraftRecesses((current) => {
      const recesses = current[String(date)] || normalizeFixtureRecesses([], `date-${date}`)
      if (recesses.length <= 1) return current
      return { ...current, [String(date)]: recesses.filter((recess) => recess.id !== recessId) }
    })
  }

  function startAddingMatch(date: number) {
    const firstMatch = matches.find((match) => match.date_number === date)
    const firstDivisionId = firstMatch ? teams.find((team) => team.id === firstMatch.local_team_id)?.division_id || '' : ''
    setAddingDate(date)
    setNewMatch({ divisionId: firstDivisionId || teams[0]?.division_id || '', localTeamId: '', visitorTeamId: '', scheduledTime: '' })
    setMessage('')
  }

  async function saveNewMatch(date: number) {
    if (!supabase) return setMessage('Supabase no está disponible.')
    const source = matches.find((match) => match.date_number === date)
    const fixture = fixtureRecords.find((item) => item.date_number === date)
    const fixtureId = fixture?.id || source?.fixture_id
    if (!fixtureId) return setMessage('No se encontró el fixture de esta fecha.')
    if (!newMatch.divisionId || !newMatch.localTeamId || !newMatch.visitorTeamId) return setMessage('Selecciona la división y los dos equipos.')
    if (newMatch.localTeamId === newMatch.visitorTeamId) return setMessage('El equipo local y visitante deben ser diferentes.')
    const localDivisionId = teams.find((team) => team.id === newMatch.localTeamId)?.division_id
    const visitorDivisionId = teams.find((team) => team.id === newMatch.visitorTeamId)?.division_id
    if (localDivisionId !== newMatch.divisionId || visitorDivisionId !== newMatch.divisionId) return setMessage('Los dos equipos deben pertenecer a la división seleccionada.')
    const { data: lastMatch, error: orderError } = await supabase
      .from('matches')
      .select('fixture_order')
      .eq('fixture_id', fixtureId)
      .order('fixture_order', { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle()
    if (orderError) return setMessage(orderError.message)
    const nextOrder = typeof lastMatch?.fixture_order === 'number' ? lastMatch.fixture_order + 1 : matches.filter((match) => match.date_number === date).length
    const { error } = await supabase
      .from('matches')
      .insert({
        fixture_id: fixtureId,
        division_id: newMatch.divisionId,
        fixture_order: nextOrder,
        local_team_id: newMatch.localTeamId,
        visitor_team_id: newMatch.visitorTeamId,
        scheduled_time: newMatch.scheduledTime || null,
      })
    if (error) return setMessage(error.message)
    setMessage(`Enfrentamiento añadido a la Fecha ${date}.`)
    setAddingDate(null)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  return {
    addRecess,
    removeRecess,
    startAddingMatch,
    saveNewMatch,
  }
}
