import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { Badge, Button, CardHeader, IconButton, Notice, Select, cx, inputClass } from '../../../../mi-equipo/ui';
import { DateField } from '../../../../mi-perfil/ui';
import { PANAMA_CITIES } from '../../../../../lib/location-options';
import { footballEight } from '../../../../../lib/football-eight';
import { isLeagueFormat, leagueFormats } from '../../../../../lib/league';
import { eventOptions } from '../../../utils';
import type { OrganizationeventspanelVm } from '../../_hooks/organization-events-panel-vm';

export function OrganizationeventspanelBlock1({ vm }: { vm: OrganizationeventspanelVm }) {
  const { disciplines, onClose, selectedEvent, setSelectedEvent, name, setName, disciplineId, setDisciplineId, modalityError, rulesError, modalityId, setModalityId, competitionFormat, setCompetitionFormat, courtsCount, setCourtsCount, legs, setLegs, playoffTeams, setPlayoffTeams, maxTeams, setMaxTeams, maxRosterSize, setMaxRosterSize, halfDuration, setHalfDuration, halftimeDuration, setHalftimeDuration, intervalDuration, setIntervalDuration, overtimeDuration, setOvertimeDuration, opensAt, setOpensAt, closesAt, setClosesAt, location, setLocation, startDate, setStartDate, message, createdTournament, loading, selectableModalities, selectedRule, isFootball, isFootball8, isBasketball3, isRugby, createTournament, field, numberInput, isQuickEvent, dateLimits } = vm
  return (
    <>
      <CardHeader id="create-event-title" title="Crear evento" size="lg" actions={onClose && <IconButton icon={X} label="Cerrar" size={36} onClick={onClose} className="border-transparent" />} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-label="Tipo de evento">
              {eventOptions.map(({ id, title, description, icon: Icon, enabled }) => {
                const active = selectedEvent === id
                return <button key={id} type="button" role="radio" aria-checked={active} disabled={!enabled} onClick={() => setSelectedEvent(id)} className={cx(
                  'flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 text-left transition-[background-color,border-color] duration-150 disabled:cursor-not-allowed',
                  active ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)] hover:border-[var(--ax-line-strong)] hover:bg-[var(--ax-hover)]',
                )}>
                  <span aria-hidden="true" className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]', active ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : enabled ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-muted)]')}><Icon size={18} /></span>
                  <span className="min-w-0 space-y-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <strong className={cx('text-sm font-semibold', enabled ? 'text-[var(--ax-text)]' : 'text-[var(--ax-text-secondary)]')}>{title}</strong>
                      {!enabled && <Badge>Próximamente</Badge>}
                    </span>
                    <span className="block text-[13px] leading-[18px] text-[var(--ax-muted)]">{description}</span>
                  </span>
                </button>
              })}
            </div>
      {(selectedEvent === 'torneo' || isQuickEvent) && <form onSubmit={createTournament} className="space-y-4 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 sm:p-5">
              <p className="text-[13px] text-[var(--ax-text-secondary)]">{isQuickEvent ? 'Torneo no oficial: podrás agregar equipos registrados y equipos temporales.' : 'Nuevo torneo: solo podrás agregar equipos registrados en AthlonX.'}</p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
                {field('Nombre del torneo', <input required value={name} onChange={(event) => setName(event.target.value)} className={inputClass} placeholder="Copa AthlonX" />, 'sm:col-span-2 lg:col-span-1')}
                <Select label="Disciplina" value={disciplineId} onChange={setDisciplineId} options={disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))} placeholder="Seleccionar disciplina" />
                <Select label="Modalidad" value={modalityId} onChange={setModalityId} options={selectableModalities.map((modality) => ({ value: modality.id, label: modality.name }))} placeholder={disciplineId ? 'Seleccionar modalidad' : 'Selecciona una disciplina'} disabled={!disciplineId || !selectableModalities.length} />
              </div>
              {disciplineId && !selectableModalities.length && <Notice tone="warning" icon={AlertTriangle}>{modalityError || 'Cargando modalidades…'}</Notice>}
              {isFootball && rulesError && <Notice tone="warning" icon={AlertTriangle}>{rulesError}</Notice>}
      
              {isBasketball3 && <div className="space-y-4">
                <Notice tone="success" icon={Info}>16 equipos · eliminación directa · una cancha · un periodo. Plantillas de 3 a 6 jugadores.</Notice>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {field('Duración del periodo (min)', numberInput(halfDuration, setHalfDuration, '1', '120'))}
                  {field('Intervalo entre partidos (min)', numberInput(intervalDuration, setIntervalDuration, '0', '120'))}
                  {field('Duración de cada prórroga (min)', numberInput(overtimeDuration, setOvertimeDuration, '1', '120'))}
                  {field('Inicio de la jornada', <input required type="time" value={opensAt} onChange={(event) => setOpensAt(event.target.value)} className={inputClass} />)}
                  {field('Cierre de la jornada', <input required type="time" value={closesAt} onChange={(event) => setClosesAt(event.target.value)} className={inputClass} />)}
                </div>
                <p className="text-xs leading-5 text-[var(--ax-muted)]">El calendario reserva periodo e intervalo. Las prórrogas pueden retrasarlo. En prórroga se requieren 2 puntos de ventaja; si se agota un bloque sin esa ventaja, continúa otro de la misma duración.</p>
              </div>}
      
              {isFootball8 && <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <Select label="Formato de juego" value={competitionFormat} onChange={setCompetitionFormat} options={[{ value: 'knockout', label: 'Eliminación directa' }]} />
                  <Select label="Número de canchas" value={courtsCount} onChange={setCourtsCount} options={[{ value: '1', label: '1 cancha' }, { value: '2', label: '2 canchas' }]} />
                  <Select label="Máximo de equipos" value={maxTeams} onChange={setMaxTeams} options={[{ value: String(footballEight.maxTeams), label: '16 equipos' }]} />
                  {field('Plantilla máxima', numberInput(maxRosterSize, setMaxRosterSize, '1'))}
                  {field('Minutos por tiempo', numberInput(halfDuration, setHalfDuration, '1', '120'))}
                  {field('Descanso entre tiempos', numberInput(halftimeDuration, setHalftimeDuration, '0', '60'))}
                  {field('Intervalo entre partidos', numberInput(intervalDuration, setIntervalDuration, '0', '120'))}
                </div>
                <Notice tone="success" icon={Info}>
                  Octavos → cuartos → semifinales → final. Si hay empate: 10 minutos extra y, si persiste, penales directos.
                  {selectedRule && <> {footballEight.playersOnField} jugadores en cancha · cambios ilimitados.</>}
                </Notice>
              </div>}
      
              {isRugby && <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Select label="Formato de juego" value={isLeagueFormat(competitionFormat) ? competitionFormat : 'round_robin'} onChange={setCompetitionFormat} options={Object.entries(leagueFormats).map(([value, label]) => ({ value, label }))} />
                  <Select label="Vueltas" value={legs} onChange={setLegs} options={[{ value: '1', label: '1 vuelta' }, { value: '2', label: 'Ida y vuelta' }, { value: '3', label: '3 vueltas' }, { value: '4', label: '4 vueltas' }]} />
                  {competitionFormat === 'league_playoffs' && <Select label="Fase final" value={playoffTeams} onChange={setPlayoffTeams} options={[{ value: '4', label: 'Semifinales y final (4)' }, { value: '2', label: 'Final directa (2)' }]} />}
                  <Select label="Número de canchas" value={courtsCount} onChange={setCourtsCount} options={[{ value: '1', label: '1 cancha' }, { value: '2', label: '2 canchas' }, { value: '3', label: '3 canchas' }]} />
                </div>
                <Notice tone="success" icon={Info}>
                  {competitionFormat === 'league_playoffs'
                    ? `Todos contra todos${legs === '2' ? ' ida y vuelta' : legs === '1' ? '' : ` a ${legs} vueltas`} y luego ${playoffTeams === '4' ? 'semifinales (1.º–4.º y 2.º–3.º) y final' : 'una final entre el 1.º y el 2.º'}.`
                    : `Cada equipo se enfrenta a todos los demás${legs === '2' ? ' dos veces (ida y vuelta)' : legs === '1' ? ' una vez' : ` ${legs} veces`}. Gana la liga el primero de la tabla.`}
                  {' '}Los partidos por fecha, los horarios y los recesos se definen al generar el fixture.
                </Notice>
              </div>}
      
              <div className="grid gap-4 sm:grid-cols-2">
                <DateField label="Fecha de inicio" value={startDate} onChange={setStartDate} min={dateLimits.min} max={dateLimits.max} hint={isBasketball3 ? undefined : 'El torneo pasa a finalizado solo cuando se conoce al campeón.'} />
                {isBasketball3
                  ? field('Sede', <input required value={location} onChange={(event) => setLocation(event.target.value)} className={inputClass} />)
                  : <Select label="Ciudad" value={location} onChange={setLocation} options={PANAMA_CITIES.map((city) => ({ value: city, label: city }))} placeholder="Seleccionar ciudad" />}
              </div>
      
              {message && <Notice tone={createdTournament ? 'success' : 'warning'} icon={createdTournament ? CheckCircle2 : AlertTriangle}>{message}</Notice>}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[var(--ax-muted)]">Se guarda como borrador para completar equipos y fixtures.</p>
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  {onClose && <Button variant="ghost" onClick={onClose} disabled={loading}>Cancelar</Button>}
                  <Button type="submit" variant="primary" disabled={loading}>{loading ? 'Guardando…' : 'Guardar borrador y continuar'}</Button>
                </div>
              </div>
            </form>}
    </>
  )
}
