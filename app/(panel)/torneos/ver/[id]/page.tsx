'use client'

import { ArrowLeft, Check, CircleAlert, Pencil, X } from 'lucide-react';
import { QuickTournamentTeamsSection } from '../../../../../Components/quick-tournament-teams-section';
import { TournamentTeamsSection } from '../../../../../Components/torneo/teams-section';
import { TournamentCallupsPanel } from '../../../../../Components/tournament-callups-panel';
import { TournamentFixtureGenerator } from '../../../../../Components/tournament-fixture-generator';
import { TournamentKnockoutBracket } from '../../../../../Components/tournament-knockout-bracket';
import { basketball } from '../../../../../lib/basketball';
import { Badge, Button, Notice } from '../../../../../Components/mi-equipo/ui';
import { SaveBar, StatTile, StatusBadge, TournamentHero, TournamentTabs, defaultMeta, sportOf, SaveBarItem } from '../../../../../Components/torneo/ui';
import { StandingsSection } from '../../../../../Components/torneo/standings';
import { EditHistorySection } from './_components/edit-history';
import { FixtureListSection } from './_components/fixture-list';
import { GeneralInfoSection } from './_components/general-info-section';
import { MatchesSection } from './_components/matches-section';
import { PlayerNumberRequestModal, TournamentShell } from './_components/modals-and-shell';
import { SummarySection } from './_components/summary-section';
import { TeamFixtureCallupDates } from './_components/teams-section';
import { formatDateRange, teamIdentityKey } from './_lib/tournament-utils';
import { createTournamentBase } from './_actions/tournament-base';
import { createSettingsActions } from './_actions/settings-actions';
import { createFixtureQueueActions } from './_actions/fixture-queue-actions';
import { createGenerateFixtureActions } from './_actions/generate-fixture-actions';
import { createOperationActions } from './_actions/operation-actions';
import { createTeamActions } from './_actions/team-actions';
import { createConfirmActions } from './_actions/confirm-actions';
import { useTournamentData } from './_hooks/use-tournament-data';





export default function PublicTournamentPage() {
  const estado = useTournamentData()
  const { params, router, searchParams, data, setData, history, setHistory, rosters, setRosters, fixtureCallups, setFixtureCallups, fixtureCallupPlayers, setFixtureCallupPlayers, matchEvents, setMatchEvents, matchEventCorrections, setMatchEventCorrections, standingAdjustments, setStandingAdjustments, ownerId, setOwnerId, availableDisciplines, setAvailableDisciplines, availableModalities, setAvailableModalities, availablePlayers, setAvailablePlayers, modalityRule, setModalityRule, officialPlayerId, setOfficialPlayerId, section, setSection, editMode, setEditMode, currentUserId, setCurrentUserId, loading, setLoading, loadedRef, matchIdsRef, error, setError, message, setMessage, isFootball, setIsFootball, tiebreakers, setTiebreakers, pendingChanges, setPendingChanges, pendingDivisionNames, setPendingDivisionNames, pendingOperations, setPendingOperations, showOperationSave, setShowOperationSave, savingOperations, setSavingOperations, dirtySection, setDirtySection, pendingSection, setPendingSection, saveDestination, setSaveDestination, availableTeams, setAvailableTeams, tournamentInvitations, setTournamentInvitations, maxTeamsLimit, setMaxTeamsLimit, maxRosterLimit, setMaxRosterLimit, competitionFormat, setCompetitionFormat, pointRules, setPointRules, storedFixtureDates, setStoredFixtureDates, stageByFixture, setStageByFixture, leagueSettings, setLeagueSettings, numberRequest, setNumberRequest, isFootballEightKnockout, isBasketball, loadTournament } = estado

  if (loading) return <TournamentShell><div aria-busy="true" aria-label="Cargando torneo" className="space-y-5"><div className="h-[120px] animate-pulse rounded-2xl bg-[var(--ax-surface-raised)] sm:h-[200px] sm:rounded-[20px]" /><div className="flex gap-5 px-4 sm:px-6"><div className="-mt-10 h-[76px] w-[76px] shrink-0 animate-pulse rounded-[14px] bg-[var(--ax-surface)] ring-4 ring-[var(--ax-bg)] sm:-mt-16 sm:h-[120px] sm:w-[120px]" /><div className="flex-1 space-y-3 pt-3"><div className="h-4 w-40 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" /><div className="h-8 w-72 max-w-full animate-pulse rounded-md bg-[var(--ax-surface-raised)]" /></div></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-[104px] animate-pulse rounded-[14px] bg-[var(--ax-surface)]" />)}</div></div></TournamentShell>
  if (error || !data?.tournament) return <TournamentShell><Notice tone="danger" icon={CircleAlert}>{error || 'Este torneo no está disponible.'}</Notice></TournamentShell>
  if (data.tournament.discipline?.code === 'baloncesto' && data.tournament.modality?.code !== '3x3') return <TournamentShell><Notice icon={CircleAlert}>La gestión de baloncesto está disponible para la modalidad 3x3. Esta modalidad todavía no tiene reglas habilitadas.</Notice></TournamentShell>

  const r0 = createTournamentBase({ ...estado })
  const r1 = createSettingsActions({ ...estado, ...r0 })
  const r2 = createFixtureQueueActions({ ...estado, ...r0, ...r1 })
  const r3 = createGenerateFixtureActions({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createOperationActions({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const r5 = createTeamActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 })
  const r6 = createConfirmActions({ ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4, ...r5, ...r6 }
  const { canManage, confirmOperations, confirmSave, dates, discardUnsavedChanges, disciplines, fixtureDates, matches, modalities, requestAddExistingPlayer, requestAddQuickPlayer, requestAddQuickTeam, requestAddTeam, requestClaimGuestPlayer, requestPlayerNumber, requestRemoveTeam, requestSave, requestScheduleFixture, requestSection, saveBeforeNavigate, showFixtureSections, showKnockout, teams, tournament, uniqueTeams } = todo


  const sport = sportOf(tournament.discipline?.code)
  const isKnockoutFormat = isFootballEightKnockout || isBasketball
  const finishedMatches = matches.filter((match) => match.status === 'finished').length
  const liveMatches = matches.filter((match) => match.status === 'live').length
  const activeMatchEvents = matchEvents.filter((event) => !event.is_corrected)
  const scoringTotal = sport === 'baloncesto'
    ? activeMatchEvents.reduce((total, event) => total + (event.points || 0), 0)
    : activeMatchEvents.filter((event) => (sport === 'rugby' ? ['try'] : ['goal', 'penalty_kick']).includes(event.event_type)).length
  const divisionCount = data.divisions?.length ?? 0
  const stats = [
    { label: 'Equipos', value: String(uniqueTeams.length), detail: maxTeamsLimit ? `de ${maxTeamsLimit} cupos` : `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` },
    isKnockoutFormat
      ? { label: 'Formato', value: 'Llave', detail: 'eliminación directa' }
      : { label: 'Fechas', value: String(dates.length), detail: dates.length ? `${divisionCount} división${divisionCount === 1 ? '' : 'es'}` : 'sin fixture' },
    { label: 'Partidos', value: matches.length ? `${finishedMatches} de ${matches.length}` : '0', detail: liveMatches ? `${liveMatches} en vivo` : 'jugados' },
    { label: sport === 'rugby' ? 'Tries' : sport === 'futbol' ? 'Goles' : 'Puntos', value: String(scoringTotal), detail: finishedMatches ? `${(scoringTotal / finishedMatches).toLocaleString('es-PA', { maximumFractionDigits: 1 })} por partido` : 'registrados' },
  ]
  // Rugby se juega todos contra todos: no muestra llaves. Fútbol y baloncesto sí.
  const showBracketTab = showKnockout && sport !== 'rugby'
  const tabs = ([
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
  ] as const)
    .filter(([value]) => (
      (value !== 'generador' || (canManage && editMode))
      && (value !== 'tablas' || (!isBasketball && !isFootballEightKnockout))
      && (value !== 'llaves' || showBracketTab)
      && (value !== 'convocatorias' || !tournament.is_quick)
      && (value !== 'fixtures' || (!isBasketball && showFixtureSections))
    ))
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

  return <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-10"><div className="mx-auto max-w-6xl space-y-5">
    <div className="ax-v2 space-y-5">
      <button type="button" onClick={() => router.back()} className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 text-sm font-semibold text-[var(--ax-muted)] transition-colors hover:text-[var(--ax-text)]"><ArrowLeft size={17} aria-hidden="true" />Volver</button>
      <TournamentHero
        name={tournament.name}
        sport={sport}
        bannerUrl={tournament.cover_url}
        photoUrl={tournament.logo_url}
        code={tournament.athlonx_code}
        badges={<>
          <StatusBadge status={tournament.status} />
          {tournament.modality && <Badge tone="success" dot={false}>{tournament.modality.name}</Badge>}
          {tournament.is_quick ? <Badge tone="warning">Torneo rápido</Badge> : <Badge>Oficial</Badge>}
          {tournament.season && <Badge>Temporada {tournament.season}</Badge>}
        </>}
        meta={defaultMeta(formatDateRange(tournament.start_date, tournament.end_date), [tournament.location, tournament.country].filter(Boolean).join(', '), tournament.organization?.name || tournament.organizer_team?.name)}
        actions={canManage && (editMode
          ? <><Badge tone="warning">Modo edición</Badge><Button variant="ghost" icon={X} onClick={exitEditMode}>Salir de edición</Button></>
          : <Button variant="primary" icon={Pencil} onClick={() => { setEditMode(true); setMessage('') }}>Editar torneo</Button>)}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">{stats.map((stat) => <StatTile key={stat.label} {...stat} />)}</div>
      <TournamentTabs tabs={tabs} active={section} onChange={(value) => requestSection(value)} />
      {pendingSection && <Notice tone="warning" icon={CircleAlert} action={<div className="flex shrink-0 gap-2"><Button size="sm" variant="ghost" onClick={() => setPendingSection(null)}>Seguir editando</Button><Button size="sm" variant="danger" onClick={discardUnsavedChanges}>Descartar</Button><Button size="sm" variant="primary" onClick={saveBeforeNavigate}>Guardar</Button></div>}>Tienes cambios sin guardar en esta sección. Guárdalos o descártalos antes de cambiar de pestaña.</Notice>}
      {message && !pendingChanges && !showOperationSave && <Notice tone={/no se|no es|no puede|no hay|error|debe|necesita|máximo|completa|selecciona|guarda o descarta/i.test(message) ? 'warning' : 'success'} icon={/no se|no es|no puede|error/i.test(message) ? CircleAlert : Check}>{message}</Notice>}
    </div>


    {section === 'resumen' && <SummarySection
      tournament={tournament}
      divisions={data.divisions ?? []}
      teams={teams}
      matches={matches}
      events={matchEvents}
      corrections={matchEventCorrections}
      rosters={rosters}
      onOpenFixtures={() => requestSection(canManage ? 'generador' : isFootballEightKnockout ? 'llaves' : 'fixtures')}
      directKnockout={isFootballEightKnockout}
      canManage={canManage && editMode}
    />}

    {section === 'tablas' && !isBasketball && <StandingsSection
      tournament={tournament}
      teams={teams}
      matches={matches.filter((match) => (stageByFixture[match.fixture_id] || 'league') === 'league')}
      playoffMatches={matches.filter((match) => ['semifinal', 'final'].includes(stageByFixture[match.fixture_id] || '')).map((match) => ({ ...match, stage: stageByFixture[match.fixture_id] }))}
      zoneSize={sport === 'rugby' ? (leagueSettings?.format === 'league_playoffs' ? leagueSettings.playoffTeams : 0) : undefined}
    />}

    {section === 'llaves' && showBracketTab && <TournamentKnockoutBracket
      tournamentId={tournament.id}
      teams={teams}
      matches={matches}
      events={matchEvents}
      canManage={canManage && editMode}
      footballEight={isFootballEightKnockout}
      discipline={tournament.discipline?.code}
      tournamentName={tournament.name}
    />}

    {section === 'equipos' && <div className={legacyPanel}>{tournament.is_quick
      ? <QuickTournamentTeamsSection
        teams={teams}
        rosters={rosters}
        divisions={data.divisions ?? []}
        availableTeams={availableTeams.filter((team) => (
          (!isBasketball || team.discipline_id === tournament.discipline?.id) &&
          !teams.some((current) => (
            teamIdentityKey(current) === teamIdentityKey(team)
          ))
        ))}
        availablePlayers={availablePlayers}
        modality={tournament.modality}
        officialPlayerId={officialPlayerId}
        maxTeams={maxTeamsLimit}
        maxRoster={isBasketball ? basketball.maxRoster : undefined}
        canManage={canManage}
        editMode={editMode}
        currentUserId={currentUserId}
        onAddTeam={requestAddTeam}
        onAddQuickTeam={requestAddQuickTeam}
        onRemoveTeam={requestRemoveTeam}
        onAddQuickPlayer={requestAddQuickPlayer}
        onAddExistingPlayer={requestAddExistingPlayer}
        onClaimGuestPlayer={requestClaimGuestPlayer}
        onNumberRequest={(request) => setNumberRequest(request)}
      />
      : <TournamentTeamsSection
        teams={teams}
        allDivisions={data.divisions ?? []}
        availableTeams={availableTeams.filter((team) => (
          (!isBasketball || team.discipline_id === tournament.discipline?.id) &&
          !teams.some((current) => (
            teamIdentityKey(current) === teamIdentityKey(team)
          ))
        ))}
        fixtureDates={fixtureDates}
        callups={fixtureCallups}
        callupPlayers={fixtureCallupPlayers}
        rosters={rosters}
        canManage={canManage}
        editMode={editMode}
        onAddTeam={requestAddTeam}
        onRemoveTeam={requestRemoveTeam}
        renderTeamDetails={(team, teamRoster) => (
          <TeamFixtureCallupDates
            team={team}
            fixtureDates={fixtureDates}
            callups={fixtureCallups}
            callupPlayers={fixtureCallupPlayers}
            rosters={teamRoster}
            canManage={canManage}
          />
        )}
      />}</div>}

    {section === 'convocatorias' && !tournament.is_quick
      && <div className={legacyPanel}><TournamentCallupsPanel
        tournamentId={tournament.id}
        divisions={data.divisions ?? []}
        teams={teams}
        matches={matches}
        rosters={rosters}
        isOwner={canManage}
        initialMatchId={searchParams.get('matchId') || undefined}
        initialTeamId={searchParams.get('teamId') || undefined}
      /></div>}

    {section === 'fixtures' && showFixtureSections && !isBasketball && <div className={legacyPanel}><FixtureListSection
      tournament={tournament}
      teams={teams}
      dates={dates}
      matches={matches}
    /></div>}

    {section === 'generador' && canManage
      && <TournamentFixtureGenerator
        tournamentId={tournament.id}
        tournamentName={tournament.name}
        tournamentStatus={tournament.status}
        competitionFormat={competitionFormat}
        footballEight={isFootballEightKnockout}
        discipline={tournament.discipline?.code}
        divisions={data.divisions ?? []}
        teams={teams}
        matches={matches}
        events={matchEvents}
        stageByFixture={stageByFixture}
        leagueSettings={leagueSettings ?? { format: 'round_robin', legs: 1, playoffTeams: 4, courts: 1, halfMinutes: 7, halftimeMinutes: 2, intervalMinutes: 10 }}
        adjustments={Object.fromEntries(standingAdjustments.map((item) => [item.team_id, item.points_adjustment]))}
        startDate={tournament.start_date}
        canManage={canManage}
        onQueueSchedule={requestScheduleFixture}
        onOpenCalendar={() => requestSection(isKnockoutFormat ? (isBasketball ? 'fixtures' : 'llaves') : 'fixtures')}
      />}

    {section === 'partidos' && <MatchesSection
      matches={matches}
      dates={dates}
      events={matchEvents}
      corrections={matchEventCorrections}
      rosters={rosters}
      onOpenFixtures={() => requestSection(canManage ? 'generador' : 'fixtures')}
      canManage={canManage && editMode}
    />}

    {section === 'general' && <div className={legacyPanel}><GeneralInfoSection
      tournament={tournament}
      divisions={data.divisions ?? []}
      disciplines={disciplines}
      modalities={modalities}
      pointRules={pointRules}
      competition={{ courts: leagueSettings?.courts ?? 1, intervalMinutes: leagueSettings?.intervalMinutes ?? 10, format: leagueSettings?.format ?? '', legs: leagueSettings?.legs ?? 1, playoffTeams: leagueSettings?.playoffTeams ?? 0, maxTeams: maxTeamsLimit, maxRoster: maxRosterLimit }}
      playersOnField={modalityRule?.players_on_field ?? null}
      canManage={canManage}
      editMode={editMode && canManage}
      onRequestSave={requestSave}
      onDirtyChange={(dirty) => setDirtySection(dirty ? 'general' : null)}
      onCancel={() => {
        setEditMode(false)
        setDirtySection(null)
        setMessage('')
      }}
      onEdit={() => {
        if (canManage) setEditMode(true)
      }}
    /></div>}

    {section === 'historial' && <EditHistorySection history={history} />}

    {pendingChanges && Object.keys(pendingChanges).length > 0 && <div className="ax-v2"><SaveBar key="general" initiallyConfirming items={generalItems} error={message} onDiscard={() => { setPendingChanges(null); setPendingDivisionNames(null); setMessage('') }} onConfirm={confirmSave} /></div>}
    {!pendingChanges && pendingOperations.length > 0 && <div className="ax-v2"><SaveBar key={`operations-${showOperationSave}`} initiallyConfirming={showOperationSave} items={operationItems} error={showOperationSave ? message : ''} saving={savingOperations} onDiscard={() => { setPendingOperations([]); setShowOperationSave(false); setMessage('') }} onConfirm={(password) => { setShowOperationSave(true); return confirmOperations(password) }} /></div>}
  </div>{numberRequest && <PlayerNumberRequestModal request={numberRequest} onCancel={() => setNumberRequest(null)} onSubmit={(requestedNumber) => void requestPlayerNumber(numberRequest.teamId, numberRequest.playerId, numberRequest.playerName, numberRequest.currentNumber, requestedNumber)} />}</main>
}
