import { useEffect } from 'react'
import { supabase } from '../../../../lib/supabase'
import { footballDefaults, isFootballBracketSize, isFootballFormat } from '../../../../lib/football-knockout'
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
    competitionFormat,
    setCompetitionFormat,
    setMaxTeams,
    setMaxRosterSize,
    setHalfDuration,
    setHalftimeDuration,
    setIntervalDuration,
    setOvertimeDuration,
    setTiebreakMode,
    setExtraHalfDuration,
    setExtraHalftimeDuration,
    setLocation,
    selectableModalities,
    selectedModality,
    selectedRule,
    isFootball,
    isFootballKnockout,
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
            'id, modality_id, players_on_field, max_roster_size, substitutions_allowed, substitutions_unlimited, half_duration_minutes, halftime_duration_minutes, extra_time_allowed, extra_time_half_minutes, draws_allowed'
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

  // Al elegir fútbol 5 vs 5 u 8 vs 8, el formulario toma las reglas de esa modalidad (plantilla, tiempos y
  // desempate). El organizador puede ajustarlas antes de crear el torneo.
  useEffect(() => {
    if (!isFootball) return
    if (selectedRule) setMaxRosterSize(String(selectedRule.max_roster_size || 12))
    if (isFootballKnockout) {
      // Conserva el formato elegido (llave o liga); por defecto, eliminación directa.
      setCompetitionFormat((current) => (isFootballFormat(current) ? current : footballDefaults.format))
      setHalfDuration(String(selectedRule?.half_duration_minutes || 20))
      setHalftimeDuration(String(selectedRule?.halftime_duration_minutes ?? 5))
      setIntervalDuration(String(footballDefaults.intervalMinutes))
      setTiebreakMode(selectedRule && !selectedRule.extra_time_allowed ? 'penalties' : footballDefaults.tiebreakMode)
      setExtraHalfDuration(String(selectedRule?.extra_time_half_minutes || footballDefaults.extraHalfMinutes))
      setExtraHalftimeDuration(String(footballDefaults.extraHalftimeMinutes))
      return
    }
    setMaxTeams(String(footballDefaults.maxTeams))
    setCompetitionFormat('quick_league')
    setHalfDuration('')
    setHalftimeDuration('')
    setIntervalDuration('')
  }, [modalityId, selectedModality, selectedRule, isFootball, isFootballKnockout])

  // La llave directa solo admite 2, 4, 8, 16, 32 o 64 equipos; la liga, cualquier cantidad de 2 a 64.
  useEffect(() => {
    if (isFootballKnockout && competitionFormat === 'knockout') {
      setMaxTeams((current) => (isFootballBracketSize(Number(current)) ? current : String(footballDefaults.maxTeams)))
    }
  }, [isFootballKnockout, competitionFormat])

  useEffect(() => {
    setModalityId((current) => (selectableModalities.some((modality) => modality.id === current) ? current : selectableModalities[0]?.id || ''))
  }, [disciplineId, modalities])
}
