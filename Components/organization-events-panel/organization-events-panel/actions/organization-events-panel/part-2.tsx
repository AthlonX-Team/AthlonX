import { FormEvent } from 'react';
import { PANAMA_COUNTRY } from '../../../../../lib/location-options';
import { supabase } from '../../../../../lib/supabase';
import { validateBasketballSettings } from '../../../../../lib/basketball';
import { slugify } from '../../../utils';
import type { useOrganizationeventspanelState } from '../../_hooks/use-organization-events-panel-state';
import type { createOrganizationeventspanelPart1 } from './part-1';
import { footballRulesIssue } from './org-events-validation';
import { insertFootballSettings, insertRugbySettings } from './org-events-settings';

export function createOrganizationeventspanelPart2(ctx: ReturnType<typeof useOrganizationeventspanelState> & ReturnType<typeof createOrganizationeventspanelPart1>) {
  const { organizationId, sourceTeamId, onCreated, router, selectedEvent, name, setName, disciplineId, rulesError, modalityId, setModalityId, competitionFormat, setCompetitionFormat, courtsCount, setCourtsCount, legs, setLegs, playoffTeams, setPlayoffTeams, maxTeams, setMaxTeams, maxRosterSize, setMaxRosterSize, halfDuration, setHalfDuration, halftimeDuration, setHalftimeDuration, intervalDuration, setIntervalDuration, overtimeDuration, opensAt, closesAt, location, setLocation, startDate, setStartDate, setMessage, setCreatedTournament, setLoading, selectedModality, selectedRule, isFootball, isFootball8, isBasketball3, isRugby } = ctx

  async function createTournament(event: FormEvent<HTMLFormElement>) {
      event.preventDefault()
      setMessage('')
      setCreatedTournament(null)
      if (!supabase || (!organizationId && !sourceTeamId)) return setMessage('Selecciona o crea un perfil organizador antes de crear un evento.')
      if (!name.trim() || !disciplineId || !modalityId || !startDate) return setMessage('Completa el nombre, la disciplina, la modalidad y la fecha de inicio del torneo.')
      const parsedCourts = Number(courtsCount)
      const parsedMaxTeams = Number(maxTeams)
      const parsedMaxRosterSize = Number(maxRosterSize)
      const parsedHalfDuration = Number(halfDuration)
      const parsedHalftimeDuration = Number(halftimeDuration)
      const parsedIntervalDuration = Number(intervalDuration)
      if (isBasketball3) {
        const settings = { period_minutes: Number(halfDuration), interval_minutes: Number(intervalDuration), overtime_minutes: Number(overtimeDuration), opens_at: opensAt, closes_at: closesAt, venue: location }
        const issue = !intervalDuration.trim() ? 'Completa el intervalo entre partidos.' : validateBasketballSettings(settings)
        if (issue) return setMessage(issue)
        setLoading(true)
        try {
          const { data, error } = await supabase.rpc('create_basketball_tournament', {
            p_values: { name: name.trim(), start_date: startDate, end_date: startDate, organization_id: organizationId || null, organizer_team_id: sourceTeamId || null, is_quick: selectedEvent === 'torneo-rapido' }, p_settings: settings,
          })
          if (error) throw error
          setCreatedTournament(data); setMessage('Torneo 3x3 creado. Abriendo su configuración…'); onCreated?.(); router.push(`/torneos/ver/${data.id}?editar=1`)
        } catch (e) { setMessage((e as Error).message || 'No se pudo crear el torneo.') } finally { setLoading(false) }
        return
      }
      const rulesIssue = footballRulesIssue({
        isFootball, isFootball8, parsedMaxTeams, competitionFormat, selectedRule, parsedCourts,
        parsedMaxRosterSize, parsedHalfDuration, parsedHalftimeDuration, parsedIntervalDuration, rulesError,
      })
      if (rulesIssue) return setMessage(rulesIssue)

      setLoading(true)
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) {
        setLoading(false)
        return setMessage('Debes iniciar sesión para crear un evento.')
      }

      const baseSlug = slugify(name) || 'torneo'
      const slug = `${baseSlug}-${Date.now().toString(36)}`
      const isQuick = selectedEvent === 'torneo-rapido'
      const { data: tournament, error } = await supabase.from('tournaments').insert({
        name: name.trim(),
        slug,
        season: new Date(startDate).getFullYear().toString(),
        start_date: startDate,
        // La fecha final se guarda sola cuando el torneo termina.
        end_date: null,
        country: PANAMA_COUNTRY,
        location: location.trim() || null,
        status: 'draft',
        is_quick: isQuick,
        created_by: userData.user.id,
        organization_id: organizationId || null,
        organizer_team_id: sourceTeamId || null,
        discipline_id: disciplineId,
        modality_id: modalityId,
      }).select('id, slug').single()

      if (error || !tournament) {
        setLoading(false)
        return setMessage(error?.message || 'No se pudo crear el torneo.')
      }

      const { data: division, error: divisionError } = await supabase
        .from('tournament_divisions')
        .insert({
          tournament_id: tournament.id,
          name: 'Primera división',
          sort_order: 0,
        })
        .select('id')
        .single()
      if (divisionError || !division) {
        setLoading(false)
        return setMessage(divisionError?.message || 'El torneo se creó, pero no se pudo preparar su división.')
      }

      if (isRugby) {
        const settingsError = await insertRugbySettings(supabase, tournament.id, {
          sevens: selectedModality?.code !== 'xv', competitionFormat, legs, playoffTeams, courtsCount,
        })
        if (settingsError !== null) {
          setLoading(false)
          return setMessage(settingsError)
        }
      }

      if (isFootball) {
        const settingsError = await insertFootballSettings(supabase, tournament.id, {
          competitionFormat, courtsCount: parsedCourts, ruleId: selectedRule?.id || null, maxTeams: parsedMaxTeams,
          maxRosterSize: parsedMaxRosterSize, halfDuration: parsedHalfDuration, halftimeDuration: parsedHalftimeDuration,
          intervalDuration: parsedIntervalDuration,
        })
        if (settingsError !== null) {
          setLoading(false)
          return setMessage(settingsError)
        }
      }

      setLoading(false)
      setCreatedTournament(tournament)
      setMessage('Torneo creado. Abriendo su configuración…')
      onCreated?.()
      router.push(`/torneos/ver/${tournament.id}?editar=1`)
      setName('')
      setModalityId('')
      setCompetitionFormat('quick_league')
      setCourtsCount('1')
      setLegs('1')
      setPlayoffTeams('4')
      setMaxTeams('14')
      setMaxRosterSize('12')
      setHalfDuration('')
      setHalftimeDuration('')
      setIntervalDuration('')
      setLocation('')
      setStartDate('')
    }

  return {
    createTournament,
  }
}
