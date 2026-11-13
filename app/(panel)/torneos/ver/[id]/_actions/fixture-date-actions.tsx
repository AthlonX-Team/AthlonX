import { supabase } from '../../../../../../lib/supabase'
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { useFixtureListState } from '../_hooks/use-fixture-list-state'
import type { createFixtureDerived } from './fixture-list-derived'
import type { createFixtureRecessActions } from './fixture-match-actions'

export function createFixtureDateActions(ctx: ReturnType<typeof useFixtureListState> & ReturnType<typeof createFixtureDerived> & ReturnType<typeof createFixtureRecessActions>) {
  const { courtsCount, deletedMatchIds, draftCourts, draftDates, draftPairs, draftRecesses, draftTimes, fixtureRecords, message, setDeletedMatchIds, setEditingDate, setMessage, tournament, matches } =
    ctx

  async function saveDate(date: number) {
    if (!supabase) return setMessage('Supabase no está disponible.')
    const dateMatches = matches.filter((match) => match.date_number === date && !deletedMatchIds.includes(match.id))
    const source = matches.find((match) => match.date_number === date)
    const sourceFixture = fixtureRecords.find((fixture) => fixture.date_number === date) || (source ? { id: source.fixture_id } : null)
    if (!sourceFixture) return setMessage('No se encontró la fecha para guardar.')
    setMessage('')
    const recesses = draftRecesses[String(date)]?.length ? draftRecesses[String(date)] : normalizeFixtureRecesses([], sourceFixture.id)
    const { error: fixtureError } = await supabase
      .from('fixtures')
      .update({ calendar_date: draftDates[String(date)] || null, recesses })
      .eq('id', sourceFixture.id)
    if (fixtureError) return setMessage(fixtureError.message)
    const occupiedSlots = new Set<string>()
    for (const match of dateMatches) {
      const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
      if (!nextPair.localTeamId || !nextPair.visitorTeamId || nextPair.localTeamId === nextPair.visitorTeamId) return setMessage('Cada enfrentamiento debe tener dos equipos diferentes.')
      const nextTime = draftTimes[match.id] || null
      const rawCourt = draftCourts[match.id] || ''
      const nextCourt = rawCourt ? Number(rawCourt) : null
      if (nextCourt !== null && (!Number.isInteger(nextCourt) || nextCourt < 1 || nextCourt > courtsCount)) {
        return setMessage(`La cancha debe estar entre 1 y ${courtsCount}.`)
      }
      const slotKey = `${nextTime || 'sin-hora'}:${nextCourt || 'sin-cancha'}`
      if (nextTime && nextCourt && occupiedSlots.has(slotKey)) {
        return setMessage(`La cancha ${nextCourt} tiene dos partidos a las ${nextTime.slice(0, 5)}.`)
      }
      if (nextTime && nextCourt) occupiedSlots.add(slotKey)
      if (nextTime !== match.scheduled_time || nextCourt !== (match.court_number || null) || nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id) {
        const { error } = await supabase
          .from('matches')
          .update({ scheduled_time: nextTime, court_number: nextCourt, local_team_id: nextPair.localTeamId, visitor_team_id: nextPair.visitorTeamId })
          .eq('id', match.id)
        if (error) return setMessage(error.message)
      }
    }
    if (deletedMatchIds.length) {
      const { error } = await supabase.from('matches').delete().in('id', deletedMatchIds)
      if (error) return setMessage(error.message)
    }
    setMessage(`Fecha ${date} actualizada correctamente.`)
    setDeletedMatchIds([])
    setEditingDate(null)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  async function deleteDate(date: number) {
    if (!supabase || !window.confirm(`¿Seguro que deseas eliminar la Fecha ${date} completa?`)) return
    // Usa la tabla de fixtures como fuente de verdad, aunque la fecha esté vacía.
    const { data: fixtureRows, error: fixtureLookupError } = await supabase.from('fixtures').select('id').eq('tournament_id', tournament.id).eq('date_number', date)
    if (fixtureLookupError) return setMessage(fixtureLookupError.message)
    const fixtureIds = (fixtureRows ?? []).map((fixture) => fixture.id)
    if (!fixtureIds.length) {
      setMessage('No se encontró la fecha seleccionada en Supabase.')
      return
    }
    const { error: matchesError } = await supabase.from('matches').delete().in('fixture_id', fixtureIds)
    if (matchesError) return setMessage(matchesError.message)
    const { error } = await supabase.from('fixtures').delete().in('id', fixtureIds)
    if (error) return setMessage(error.message)
    setMessage(`Fecha ${date} eliminada correctamente.`)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function deleteMatch(matchId: string) {
    if (!supabase || !window.confirm('¿Seguro que deseas eliminar este enfrentamiento?')) return
    const { error } = await supabase.from('matches').delete().eq('id', matchId)
    if (error) {
      setMessage(error.message)
      return
    }
    setMessage('Enfrentamiento eliminado correctamente.')
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  return {
    saveDate,
    deleteDate,
    deleteMatch,
  }
}
