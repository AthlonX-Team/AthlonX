import { sportOf, SaveBarItem } from '../../../../../../Components/torneo/ui'
import { createTournamentBase } from './tournament-base'
import { createSettingsActions } from './settings-actions'
import { createFixtureQueueActions } from './fixture-queue-actions'
import { createGenerateFixtureActions } from './generate-fixture-actions'
import { createOperationActions } from './operation-actions'
import { createTeamActions } from './team-actions'
import { createConfirmActions } from './confirm-actions'
import type { useTournamentData } from '../_hooks/use-tournament-data'

// Vista del torneo: une estado, acciones y valores derivados en un solo objeto para los componentes.
export function buildTournamentVm(estado: ReturnType<typeof useTournamentData>) {
  const r0 = createTournamentBase({ ...estado })
  const r1 = createSettingsActions({ ...estado, ...r0 })
  const r2 = createFixtureQueueActions({ ...estado, ...r0, ...r1 })
  const r3 = createGenerateFixtureActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createOperationActions({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createTeamActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createConfirmActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 }
  const {
    canManage,
    data,
    dates,
    dirtySection,
    editMode,
    isBasketball,
    isFootballEightKnockout,
    matchEvents,
    matches,
    maxTeamsLimit,
    pendingChanges,
    pendingOperations,
    section,
    setEditMode,
    setMessage,
    setPendingOperations,
    setSection,
    showFixtureSections,
    showKnockout,
    tournament,
    uniqueTeams,
  } = todo
  const sport = sportOf(tournament.discipline?.code)
  const isKnockoutFormat = isFootballEightKnockout || isBasketball
  const finishedMatches = matches.filter((match) => match.status === 'finished').length
  const liveMatches = matches.filter((match) => match.status === 'live').length
  const activeMatchEvents = matchEvents.filter((event) => !event.is_corrected)
  const scoringTotal =
    sport === 'baloncesto'
      ? activeMatchEvents.reduce((total, event) => total + (event.points || 0), 0)
      : activeMatchEvents.filter((event) => (sport === 'rugby' ? ['try'] : ['goal', 'penalty_kick']).includes(event.event_type)).length
  const divisionCount = data.divisions?.length ?? 0
  const stats = [
    { label: 'Equipos', value: String(uniqueTeams.length), detail: maxTeamsLimit ? `de ${maxTeamsLimit} cupos` : `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` },
    isKnockoutFormat
      ? { label: 'Formato', value: 'Llave', detail: 'eliminación directa' }
      : { label: 'Fechas', value: String(dates.length), detail: dates.length ? `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` : 'sin fixture' },
    { label: 'Partidos', value: matches.length ? `${finishedMatches} de ${matches.length}` : '0', detail: liveMatches ? `${liveMatches} en vivo` : 'jugados' },
    {
      label: sport === 'rugby' ? 'Tries' : sport === 'futbol' ? 'Goles' : 'Puntos',
      value: String(scoringTotal),
      detail: finishedMatches ? `${(scoringTotal / finishedMatches).toLocaleString('es-PA', { maximumFractionDigits: 1 })} por partido` : 'registrados',
    },
  ]
  // Rugby se juega todos contra todos: no muestra llaves. Fútbol y baloncesto sí.
  const showBracketTab = showKnockout && sport !== 'rugby'
  const tabs = (
    [
      ['resumen', 'Resumen'],
      ['tablas', isBasketball ? 'Clasificación' : 'Tablas'],
      ['llaves', 'Llaves'],
      ['equipos', 'Equipos y plantillas'],
      ['convocatorias', 'Convocatorias'],
      ['fixtures', isBasketball ? 'Cronograma' : 'Fixtures'],
      ['generador', 'Generador'],
      ['partidos', 'Partidos'],
      ['general', 'Información'],
      ['historial', 'Historial'],
    ] as const
  )
    .filter(
      ([value]) =>
        (value !== 'generador' || (canManage && editMode)) &&
        (value !== 'tablas' || (!isBasketball && !isFootballEightKnockout)) &&
        (value !== 'llaves' || showBracketTab) &&
        (value !== 'convocatorias' || !tournament.is_quick) &&
        (value !== 'fixtures' || (!isBasketball && showFixtureSections))
    )
    .map(([value, label]) => ({ value, label }))
  const operationItems: SaveBarItem[] = pendingOperations.map((operation) => ({
    id: operation.id,
    label: operation.title,
    detail: operation.changes.map((change) => change.after).join(' · '),
    onRemove: () => setPendingOperations((current) => current.filter((item) => item.id !== operation.id)),
  }))
  const generalItems: SaveBarItem[] = Object.entries(pendingChanges ?? {}).map(([key, change]) => ({ id: key, label: change.label, detail: `${change.before} → ${change.after}` }))
  const legacyPanel = 'rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:p-6'

  function exitEditMode() {
    if (pendingOperations.length || dirtySection || pendingChanges) return setMessage('Guarda o descarta los cambios antes de salir del modo edición.')
    setEditMode(false)
    setMessage('')
    if (section === 'generador') setSection('resumen')
  }
  return {
    ...todo,
    sport,
    isKnockoutFormat,
    finishedMatches,
    liveMatches,
    activeMatchEvents,
    scoringTotal,
    divisionCount,
    stats,
    showBracketTab,
    tabs,
    operationItems,
    generalItems,
    legacyPanel,
    exitEditMode,
  }
}

export type TournamentVm = ReturnType<typeof buildTournamentVm>
