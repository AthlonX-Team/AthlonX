import { useEffect } from 'react'
import { supabase } from '../../../../lib/supabase'
import { footballEight } from '../../../../lib/football-eight'
import { isLeagueFormat } from '../../../../lib/league'
import { Modality, ModalityRule } from '../../types'
import type { OrganizationeventspanelVm } from './organization-events-panel-vm'

// Efectos de organization-events-panel: sincronizan con el estado y con los datos.
export function useOrganizationeventspanelSync(vm: OrganizationeventspanelVm) {
  const {
    disciplines,
    name,
    disciplineId,
    setDisciplineId,
    modalities,
    setModalities,
    setModalityError,
    setRulesError,
    modalityId,
    setModalityId,
    setModalityRules,
    setCompetitionFormat,
    setMaxTeams,
    setMaxRosterSize,
    setHalfDuration,
    setHalftimeDuration,
    setIntervalDuration,
    setOvertimeDuration,
    setLocation,
    selectableModalities,
    selectedModality,
    selectedRule,
    isFootball,
    isFootball8,
    isBasketball3,
    isRugby,
  } = vm
  useEffect(() => {
    setDisciplineId((current) => current || disciplines[0]?.id || '')
  }, [disciplines])

  useEffect(() => {
    async function loadModalities() {
      if (!supabase) return
      const [{ data, error }, rulesResult] = await Promise.all([
        supabase.from('sport_modalities').select('id, name, code, discipline_id').eq('is_active', true).order('name'),
        supabase
          .from('sport_modality_rules')
          .select(
            'id, modality_id, players_on_field, max_roster_size, substitutions_allowed, substitutions_unlimited, half_duration_minutes, halftime_duration_minutes, extra_time_allowed, draws_allowed'
          ),
      ])
      setModalities((data ?? []) as Modality[])
      setModalityRules((rulesResult.data ?? []) as ModalityRule[])
      setModalityError(
        error
          ? 'No se pudieron cargar las modalidades. Ejecuta la migración de disciplinas y modalidades en Supabase.'
          : !data?.length
            ? 'No hay modalidades activas disponibles. Ejecuta la migración de disciplinas y modalidades en Supabase.'
            : ''
      )
      setRulesError(rulesResult.error ? 'No se pudieron cargar las reglas de las modalidades. Ejecuta la migración de reglas de fútbol en Supabase.' : '')
    }
    void loadModalities()
  }, [])

  // Rugby se juega por liga: todos contra todos por defecto.
  useEffect(() => {
    if (isRugby) setCompetitionFormat((current) => (isLeagueFormat(current) ? current : 'round_robin'))
  }, [isRugby])

  useEffect(() => {
    if (!isBasketball3) return
    setHalfDuration('')
    setIntervalDuration('')
    setOvertimeDuration('')
    setLocation('Universidad Tecnológica de Panamá (UTP)')
  }, [isBasketball3])

  // Aplica los valores iniciales de la modalidad seleccionada.
  useEffect(() => {
    if (!isFootball) return
    if (isFootball8) {
      setMaxRosterSize(String(footballEight.maxRosterSize))
    } else if (selectedRule) {
      setMaxRosterSize(String(selectedRule.max_roster_size || 12))
    }
    if (isFootball8) {
      setMaxTeams(String(footballEight.maxTeams))
      setCompetitionFormat(footballEight.format)
      setHalfDuration(String(footballEight.halfMinutes))
      setHalftimeDuration(String(footballEight.halftimeMinutes))
      setIntervalDuration('10')
      return
    }
    setMaxTeams(String(footballEight.maxTeams))
    setCompetitionFormat('quick_league')
    setHalfDuration('')
    setHalftimeDuration('')
    setIntervalDuration('')
  }, [modalityId, selectedModality, selectedRule, isFootball, isFootball8])

  useEffect(() => {
    setModalityId((current) => (selectableModalities.some((modality) => modality.id === current) ? current : selectableModalities[0]?.id || ''))
  }, [disciplineId, modalities])
}
