import { Info } from 'lucide-react'
import {
  footballBracketPath,
  footballBracketSizeLabel,
  footballBracketSizes,
  footballFormats,
  footballPlayoffOptions,
  footballPlayoffSummary,
  footballTiebreakOptions,
  footballTiebreakSummary,
} from '../../../../../lib/football-knockout'
import { isLeagueFormat, leagueFormats } from '../../../../../lib/league'
import { Notice, Select, inputClass } from '../../../../mi-equipo/ui'
import type { OrganizationeventspanelVm } from '../../_hooks/organization-events-panel-vm'

// Opciones de cada formato de torneo: baloncesto 3x3, fútbol por llave (5 vs 5 y 8 vs 8) y rugby.
export function OrgEventFormatOptions({ vm }: { vm: OrganizationeventspanelVm }) {
  const {
    competitionFormat,
    setCompetitionFormat,
    courtsCount,
    setCourtsCount,
    legs,
    setLegs,
    playoffTeams,
    setPlayoffTeams,
    maxTeams,
    setMaxTeams,
    maxRosterSize,
    setMaxRosterSize,
    halfDuration,
    setHalfDuration,
    halftimeDuration,
    setHalftimeDuration,
    intervalDuration,
    setIntervalDuration,
    overtimeDuration,
    setOvertimeDuration,
    opensAt,
    setOpensAt,
    closesAt,
    setClosesAt,
    selectedRule,
    isFootballKnockout,
    tiebreakMode,
    setTiebreakMode,
    extraHalfDuration,
    setExtraHalfDuration,
    extraHalftimeDuration,
    setExtraHalftimeDuration,
    isBasketball3,
    isRugby,
    field,
    numberInput,
  } = vm
  const footballKnockoutFormat = competitionFormat === 'knockout'
  return (
    <>
        {isBasketball3 && (
          <div className="space-y-4">
            <Notice tone="success" icon={Info}>
              16 equipos · eliminación directa · una cancha · un periodo. Plantillas de 3 a 6 jugadores.
            </Notice>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field('Duración del periodo (min)', numberInput(halfDuration, setHalfDuration, '1', '120'))}
              {field('Intervalo entre partidos (min)', numberInput(intervalDuration, setIntervalDuration, '0', '120'))}
              {field('Duración de cada prórroga (min)', numberInput(overtimeDuration, setOvertimeDuration, '1', '120'))}
              {field('Inicio de la jornada', <input required type="time" value={opensAt} onChange={(event) => setOpensAt(event.target.value)} className={inputClass} />)}
              {field('Cierre de la jornada', <input required type="time" value={closesAt} onChange={(event) => setClosesAt(event.target.value)} className={inputClass} />)}
            </div>
            <p className="text-xs leading-5 text-[var(--ax-muted)]">
              El calendario reserva periodo e intervalo. Las prórrogas pueden retrasarlo. En prórroga se requieren 2 puntos de ventaja; si se agota un bloque sin esa
              ventaja, continúa otro de la misma duración.
            </p>
          </div>
        )}

        {isFootballKnockout && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Select label="Formato de juego" value={competitionFormat} onChange={setCompetitionFormat} options={[...footballFormats]} />
              {footballKnockoutFormat ? (
                <Select
                  label="Equipos"
                  value={maxTeams}
                  onChange={setMaxTeams}
                  options={footballBracketSizes.map((size) => ({ value: String(size), label: footballBracketSizeLabel(size) }))}
                />
              ) : (
                field('Máximo de equipos', numberInput(maxTeams, setMaxTeams, '2', '64'))
              )}
              <Select
                label="Número de canchas"
                value={courtsCount}
                onChange={setCourtsCount}
                options={[
                  { value: '1', label: '1 cancha' },
                  { value: '2', label: '2 canchas' },
                ]}
              />
              {field('Plantilla máxima', numberInput(maxRosterSize, setMaxRosterSize, String(selectedRule?.players_on_field || 1)))}
              {field('Minutos por tiempo', numberInput(halfDuration, setHalfDuration, '1', '120'))}
              {field('Descanso entre tiempos', numberInput(halftimeDuration, setHalftimeDuration, '0', '60'))}
              {field('Intervalo entre partidos', numberInput(intervalDuration, setIntervalDuration, '0', '120'))}
              {!footballKnockoutFormat && (
                <Select
                  label="Vueltas"
                  value={legs}
                  onChange={setLegs}
                  options={[
                    { value: '1', label: '1 vuelta' },
                    { value: '2', label: 'Ida y vuelta' },
                    { value: '3', label: '3 vueltas' },
                    { value: '4', label: '4 vueltas' },
                  ]}
                />
              )}
              {competitionFormat === 'league_playoffs' && <Select label="Fase final" value={playoffTeams} onChange={setPlayoffTeams} options={footballPlayoffOptions} />}
            </div>
            {/* El desempate aplica a la llave directa y a la fase final; en la fase de liga se puede empatar. */}
            {competitionFormat !== 'round_robin' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Select
                  label={footballKnockoutFormat ? 'Si hay empate' : 'Si hay empate en la fase final'}
                  value={tiebreakMode}
                  onChange={(value) => setTiebreakMode(value === 'penalties' ? 'penalties' : 'extra_time')}
                  options={footballTiebreakOptions}
                />
                {tiebreakMode === 'extra_time' && (
                  <>
                    {field('Minutos por tiempo extra', numberInput(extraHalfDuration, setExtraHalfDuration, '1', '60'))}
                    {field('Descanso del tiempo extra', numberInput(extraHalftimeDuration, setExtraHalftimeDuration, '0', '30'))}
                  </>
                )}
              </div>
            )}
            <Notice tone="success" icon={Info}>
              {footballKnockoutFormat
                ? `Eliminación directa: ${footballBracketPath(Number(maxTeams)).toLowerCase()}.`
                : `Liga: todos contra todos${legs === '2' ? ' ida y vuelta' : legs === '1' ? '' : ` a ${legs} vueltas`}; el empate da 1 punto.${
                    competitionFormat === 'league_playoffs' ? ` Luego ${footballPlayoffSummary(Number(playoffTeams))}.` : ' Gana el primero de la tabla.'
                  }`}{' '}
              {competitionFormat !== 'round_robin' &&
                footballTiebreakSummary(tiebreakMode, Number(extraHalfDuration) || 0, Number(extraHalftimeDuration) || 0).replace(
                  'Si hay empate',
                  footballKnockoutFormat ? 'Si hay empate' : 'En la fase final, si hay empate'
                )}
              {selectedRule && (
                <>
                  {' '}
                  {selectedRule.players_on_field} jugadores en cancha ·{' '}
                  {selectedRule.substitutions_unlimited ? 'cambios ilimitados' : `${selectedRule.substitutions_allowed ?? 0} cambios`}.
                </>
              )}
            </Notice>
          </div>
        )}

        {isRugby && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                label="Formato de juego"
                value={isLeagueFormat(competitionFormat) ? competitionFormat : 'round_robin'}
                onChange={setCompetitionFormat}
                options={Object.entries(leagueFormats).map(([value, label]) => ({ value, label }))}
              />
              <Select
                label="Vueltas"
                value={legs}
                onChange={setLegs}
                options={[
                  { value: '1', label: '1 vuelta' },
                  { value: '2', label: 'Ida y vuelta' },
                  { value: '3', label: '3 vueltas' },
                  { value: '4', label: '4 vueltas' },
                ]}
              />
              {competitionFormat === 'league_playoffs' && (
                <Select
                  label="Fase final"
                  value={playoffTeams}
                  onChange={setPlayoffTeams}
                  options={[
                    { value: '4', label: 'Semifinales y final (4)' },
                    { value: '2', label: 'Final directa (2)' },
                  ]}
                />
              )}
              <Select
                label="Número de canchas"
                value={courtsCount}
                onChange={setCourtsCount}
                options={[
                  { value: '1', label: '1 cancha' },
                  { value: '2', label: '2 canchas' },
                  { value: '3', label: '3 canchas' },
                ]}
              />
            </div>
            <Notice tone="success" icon={Info}>
              {competitionFormat === 'league_playoffs'
                ? `Todos contra todos${legs === '2' ? ' ida y vuelta' : legs === '1' ? '' : ` a ${legs} vueltas`} y luego ${
                    playoffTeams === '4' ? 'semifinales (1.º–4.º y 2.º–3.º) y final' : 'una final entre el 1.º y el 2.º'
                  }.`
                : `Cada equipo se enfrenta a todos los demás${legs === '2' ? ' dos veces (ida y vuelta)' : legs === '1' ? ' una vez' : ` ${legs} veces`}. Gana la liga el primero de la tabla.`}{' '}
              Los partidos por fecha, los horarios y los recesos se definen al generar el fixture.
            </Notice>
          </div>
        )}
    </>
  )
}
