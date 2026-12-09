import { TournamentFixtureGenerator } from '../../../../../../Components/tournament-fixture-generator'
import { EditHistorySection } from './edit-history'
import { GeneralInfoSection } from './general-info-section'
import { MatchesSection } from './matches-section'
import type { TournamentVm } from '../_actions/tournament-vm'

export function TournamentSectionsB({ vm }: { vm: TournamentVm }) {
  const {
    canManage,
    canRunMatches,
    competitionFormat,
    data,
    dates,
    disciplines,
    editMode,
    history,
    isBasketball,
    isFootballKnockout,
    isKnockoutFormat,
    leagueSettings,
    legacyPanel,
    matchEventCorrections,
    matchEvents,
    matches,
    maxRosterLimit,
    maxTeamsLimit,
    modalities,
    modalityRule,
    pointRules,
    requestSave,
    requestScheduleFixture,
    requestSection,
    rosters,
    section,
    setDirtySection,
    setEditMode,
    setMessage,
    stageByFixture,
    standingAdjustments,
    teams,
    tournament,
  } = vm
  return (
    <>
      {section === 'generador' && canManage && (
        <TournamentFixtureGenerator
          tournamentId={tournament.id}
          tournamentName={tournament.name}
          tournamentStatus={tournament.status}
          competitionFormat={competitionFormat}
          footballKnockout={isFootballKnockout}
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
        />
      )}

      {section === 'partidos' && (
        <MatchesSection
          matches={matches}
          dates={dates}
          events={matchEvents}
          corrections={matchEventCorrections}
          rosters={rosters}
          onOpenFixtures={() => requestSection(canManage ? 'generador' : 'fixtures')}
          canManage={canRunMatches && editMode}
        />
      )}

      {section === 'general' && (
        <div className={legacyPanel}>
          <GeneralInfoSection
            tournament={tournament}
            divisions={data.divisions ?? []}
            disciplines={disciplines}
            modalities={modalities}
            pointRules={pointRules}
            competition={{
              courts: leagueSettings?.courts ?? 1,
              intervalMinutes: leagueSettings?.intervalMinutes ?? 10,
              format: leagueSettings?.format ?? '',
              legs: leagueSettings?.legs ?? 1,
              playoffTeams: leagueSettings?.playoffTeams ?? 0,
              maxTeams: maxTeamsLimit,
              maxRoster: maxRosterLimit,
              knockoutTiebreak: isFootballKnockout ? leagueSettings?.tiebreak || 'Tiempo extra y penales.' : null,
            }}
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
          />
        </div>
      )}

      {section === 'historial' && <EditHistorySection history={history} />}
    </>
  )
}
