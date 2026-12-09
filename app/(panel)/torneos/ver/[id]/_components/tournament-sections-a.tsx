import { QuickTournamentTeamsSection } from '../../../../../../Components/quick-tournament-teams-section/quick-tournament-teams-section/quick-tournament-teams-section'
import { TournamentTeamsSection } from '../../../../../../Components/torneo/teams-section/tournament-teams-section/tournament-teams-section'
import { TournamentCallupsPanel } from '../../../../../../Components/tournament-callups-panel/tournament-callups-panel/tournament-callups-panel'
import { TournamentKnockoutBracket } from '../../../../../../Components/tournament-knockout-bracket/tournament-knockout-bracket'
import { StandingsSection } from '../../../../../../Components/torneo/standings'
import { FixtureListSection } from './fixture-list'
import { SummarySection } from './summary-section'
import { TeamFixtureCallupDates } from './team-fixture-callup-dates'
import { teamIdentityKey } from '../_lib/tournament-utils'
import type { TournamentVm } from '../_actions/tournament-vm'

export function TournamentSectionsA({ vm }: { vm: TournamentVm }) {
  const {
    availablePlayers,
    availableTeams,
    canManage,
    competitionFormat,
    currentUserId,
    data,
    dates,
    editMode,
    editQuickPlayer,
    editQuickTeam,
    fixtureCallupPlayers,
    fixtureCallups,
    fixtureDates,
    isBasketball,
    isFootballKnockout,
    leagueSettings,
    legacyPanel,
    matchEventCorrections,
    matchEvents,
    matches,
    maxRosterLimit,
    maxTeamsLimit,
    officialPlayerId,
    requestAddExistingPlayer,
    requestAddQuickPlayer,
    requestAddQuickTeam,
    requestAddTeam,
    requestClaimGuestPlayer,
    requestRemoveTeam,
    requestSection,
    rosters,
    searchParams,
    section,
    setNumberRequest,
    showBracketTab,
    showFixtureSections,
    sport,
    stageByFixture,
    teams,
    tournament,
  } = vm
  return (
    <>
      {section === 'resumen' && (
        <SummarySection
          tournament={tournament}
          divisions={data.divisions ?? []}
          teams={teams}
          matches={matches}
          events={matchEvents}
          corrections={matchEventCorrections}
          rosters={rosters}
          onOpenFixtures={() => requestSection(canManage ? 'generador' : isFootballKnockout ? 'llaves' : 'fixtures')}
          directKnockout={isFootballKnockout}
          canManage={canManage && editMode}
        />
      )}

      {section === 'tablas' && !isBasketball && (
        <StandingsSection
          tournament={tournament}
          teams={teams}
          matches={matches.filter((match) => (stageByFixture[match.fixture_id] || 'league') === 'league')}
          playoffMatches={matches.filter((match) => ['quarterfinal', 'semifinal', 'final'].includes(stageByFixture[match.fixture_id] || '')).map((match) => ({ ...match, stage: stageByFixture[match.fixture_id] }))}
          // Rugby y la liga de fútbol marcan la zona de clasificación según los equipos que pasan a la fase final.
          zoneSize={
            sport === 'rugby' || (sport === 'futbol' && ['round_robin', 'league_playoffs'].includes(competitionFormat))
              ? leagueSettings?.format === 'league_playoffs'
                ? leagueSettings.playoffTeams
                : 0
              : undefined
          }
        />
      )}

      {section === 'llaves' && showBracketTab && (
        <TournamentKnockoutBracket
          tournamentId={tournament.id}
          teams={teams}
          matches={matches}
          events={matchEvents}
          canManage={canManage && editMode}
          footballKnockout={isFootballKnockout}
          discipline={tournament.discipline?.code}
          tournamentName={tournament.name}
        />
      )}

      {section === 'equipos' && (
        <div className={legacyPanel}>
          {tournament.is_quick ? (
            <QuickTournamentTeamsSection
              tournamentId={tournament.id}
              teams={teams}
              rosters={rosters}
              divisions={data.divisions ?? []}
              availableTeams={availableTeams.filter(
                (team) => (!isBasketball || team.discipline_id === tournament.discipline?.id) && !teams.some((current) => teamIdentityKey(current) === teamIdentityKey(team))
              )}
              availablePlayers={availablePlayers}
              modality={tournament.modality}
              officialPlayerId={officialPlayerId}
              maxTeams={maxTeamsLimit}
              maxRoster={isBasketball || sport === 'futbol' ? maxRosterLimit : undefined}
              canManage={canManage}
              editMode={editMode}
              currentUserId={currentUserId}
              onAddTeam={requestAddTeam}
              onAddQuickTeam={requestAddQuickTeam}
              onRemoveTeam={requestRemoveTeam}
              onAddQuickPlayer={requestAddQuickPlayer}
              onAddExistingPlayer={requestAddExistingPlayer}
              onEditTeam={editQuickTeam}
              onEditPlayer={editQuickPlayer}
              onClaimGuestPlayer={requestClaimGuestPlayer}
              onNumberRequest={(request) => setNumberRequest(request)}
            />
          ) : (
            <TournamentTeamsSection
              teams={teams}
              allDivisions={data.divisions ?? []}
              availableTeams={availableTeams.filter(
                (team) => (!isBasketball || team.discipline_id === tournament.discipline?.id) && !teams.some((current) => teamIdentityKey(current) === teamIdentityKey(team))
              )}
              fixtureDates={fixtureDates}
              callups={fixtureCallups}
              callupPlayers={fixtureCallupPlayers}
              rosters={rosters}
              canManage={canManage}
              editMode={editMode}
              onAddTeam={requestAddTeam}
              onRemoveTeam={requestRemoveTeam}
              renderTeamDetails={(team, teamRoster) => (
                <TeamFixtureCallupDates team={team} fixtureDates={fixtureDates} callups={fixtureCallups} callupPlayers={fixtureCallupPlayers} rosters={teamRoster} canManage={canManage} />
              )}
            />
          )}
        </div>
      )}

      {section === 'convocatorias' && !tournament.is_quick && (
        <div className={legacyPanel}>
          <TournamentCallupsPanel
            tournamentId={tournament.id}
            divisions={data.divisions ?? []}
            teams={teams}
            matches={matches}
            rosters={rosters}
            isOwner={canManage}
            initialMatchId={searchParams.get('matchId') || undefined}
            initialTeamId={searchParams.get('teamId') || undefined}
          />
        </div>
      )}

      {section === 'fixtures' && showFixtureSections && !isBasketball && (
        <div className={legacyPanel}>
          <FixtureListSection tournament={tournament} teams={teams} dates={dates} matches={matches} />
        </div>
      )}
    </>
  )
}
