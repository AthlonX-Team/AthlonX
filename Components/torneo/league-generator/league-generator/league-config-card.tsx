'use client'

import { CircleAlert, Coffee, Info, Plus, Wand2, X } from 'lucide-react'
import { Button, Card, CardHeader, cx, FieldLabel, inputClass, Notice, Select } from '../../../mi-equipo/ui'
import { DateField, Switch } from '../../../mi-perfil/ui'
import { dateLabel, addDays } from '../utils'
import type { LeagueVm } from './use-league-generator'

const numberField = (label: string, value: number, onChange: (value: number) => void, min: number, max: number) => <label className="block min-w-0"><FieldLabel>{label}</FieldLabel><input type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} className={inputClass} /></label>

// Tarjeta de configuración: partidos por fecha, horarios, recesos y avisos. Genera o crea la fecha.
export function LeagueConfigCard({ vm }: { vm: LeagueVm }) {
  const { mode, settings, update, preview, custom, firstDate, dateLimits } = vm
  const blockLabel = settings.courts > 1 ? 'de la tanda' : 'del partido'
  const { error } = vm
  return (
    <Card labelledBy="league-config">
      <CardHeader id="league-config" title={mode === 'automatic' ? 'Partidos y horarios' : 'Enfrentamientos'} subtitle={`${mode === 'automatic' ? 'Las fechas se crean solas hasta completar la liga.' : 'Una fecha con los partidos que elijas.'} ${settings.courts} cancha${settings.courts === 1 ? '' : 's'}, según la configuración del torneo.`} />
      <div className="mt-5 space-y-4">
        {mode === 'automatic' && <div className="grid grid-cols-2 gap-3">
          <label className="block"><FieldLabel>Partidos por fecha</FieldLabel><input type="number" min="1" inputMode="numeric" value={vm.matchesPerDate} placeholder={String(vm.suggested)} onChange={(event) => vm.setMatchesPerDate(event.target.value)} className={inputClass} /></label>
          <Select label="Máximo por equipo en una fecha" value={vm.maxPerTeam} onChange={vm.setMaxPerTeam} options={['1', '2', '3', '4'].map((value) => ({ value, label: `${value} partido${value === '1' ? '' : 's'}` }))} />
        </div>}
        {mode === 'manual' && <>
          <Select label="División" value={vm.manualDivisionId} onChange={(value) => { vm.setManualDivisionId(value); vm.setLocalTeamId(''); vm.setVisitorTeamId('') }} options={vm.divisions.map((division) => ({ value: division.id, label: division.name }))} />
          <div className="grid grid-cols-2 gap-3">
            <Select label="Local" value={vm.localTeamId} onChange={vm.setLocalTeamId} placeholder="Elegir" options={vm.teams.filter((team) => team.division_id === vm.manualDivisionId).map((team) => ({ value: team.id, label: team.name }))} />
            <Select label="Visitante" value={vm.visitorTeamId} onChange={vm.setVisitorTeamId} placeholder="Elegir" options={vm.teams.filter((team) => team.division_id === vm.manualDivisionId && team.id !== vm.localTeamId).map((team) => ({ value: team.id, label: team.name }))} />
          </div>
          <Button icon={Plus} onClick={vm.addManual} disabled={!vm.localTeamId || !vm.visitorTeamId} className="w-full">Agregar enfrentamiento</Button>
          {vm.manualPairings.length > 0 && <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
            {vm.manualPairings.map((pairing, index) => <li key={`${pairing.localTeamId}-${pairing.visitorTeamId}-${index}`} className="flex items-center gap-2 px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium text-[var(--ax-text)]">{vm.teamName(pairing.localTeamId)} <span className="px-1 text-[var(--ax-muted)]">vs</span> {vm.teamName(pairing.visitorTeamId)}</span>
              <button type="button" onClick={() => vm.setManualPairings((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label="Quitar enfrentamiento" className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"><X size={15} /></button>
            </li>)}
          </ul>}
        </>}

        <div className="flex items-start justify-between gap-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
          <div className="min-w-0"><p className="text-sm font-semibold text-[var(--ax-text)]">Permitir partidos seguidos</p><p className="mt-0.5 text-xs leading-[18px] text-[var(--ax-muted)]">{vm.allowBackToBack ? 'Un equipo puede jugar dos partidos uno tras otro.' : `Cada equipo descansa al menos un partido entre los suyos.${settings.courts > 1 ? ' Si hace falta, una cancha queda libre en esa tanda.' : ''}`}</p></div>
          <Switch label="Permitir partidos seguidos" checked={vm.allowBackToBack} onChange={vm.setAllowBackToBack} />
        </div>


        <div className="grid grid-cols-2 gap-3">
          <div className={mode === 'automatic' ? 'col-span-2' : ''}><DateField label={mode === 'automatic' ? 'Día de la primera fecha' : 'Día de la fecha'} value={firstDate} onChange={vm.setFirstDate} min={dateLimits.min} max={dateLimits.max} /></div>
          {mode === 'automatic' && <div className="col-span-2">
            <Select label="¿Cada cuánto se juega una fecha?" value={vm.daysBetween} onChange={vm.setDaysBetween} options={[{ value: '7', label: 'Cada semana' }, { value: '14', label: 'Cada 2 semanas' }, { value: '1', label: 'Todos los días (días seguidos)' }, { value: 'custom', label: 'Personalizado (eliges cada día)' }]} />
            {custom && preview.dates.length > 1 && <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {preview.dates.slice(1).map((date, offset) => <DateField key={offset + 1} label={`Día de la fecha ${offset + 2}`} value={date.calendarDate || ''} onChange={(value) => vm.setCustomDates((current) => ({ ...current, [offset + 1]: value }))} min={firstDate || dateLimits.min} max={dateLimits.max} />)}
            </div>}
            {custom && preview.dates.some((date, index) => index > 0 && (date.calendarDate || '') <= (preview.dates[index - 1].calendarDate || '')) && <p className="mt-2 text-xs font-medium text-[var(--ax-warning-text)]">Hay fechas en el mismo día o antes de la anterior. Revisa el orden.</p>}
            {!custom && firstDate && preview.dates.length > 1 && <p className="mt-1.5 text-xs text-[var(--ax-muted)]">{preview.dates.slice(0, 3).map((date, index) => `Fecha ${index + 1}: ${dateLabel(date.calendarDate)}`).join(' · ')}{preview.dates.length > 3 ? ' …' : ''}</p>}
          </div>}
          <label className="block"><FieldLabel>Primer partido</FieldLabel><input type="time" value={vm.firstTime} onChange={(event) => vm.setFirstTime(event.target.value)} className={cx(inputClass, 'cursor-pointer')} /></label>
          {numberField('Minutos por tiempo', settings.halfMinutes, (value) => update({ halfMinutes: value }), 1, 60)}
          {numberField('Medio tiempo (min)', settings.halftimeMinutes, (value) => update({ halftimeMinutes: value }), 0, 30)}
          {numberField('Intervalo entre partidos', settings.intervalMinutes, (value) => update({ intervalMinutes: value }), 0, 120)}
        </div>

        <div className="space-y-2">
          {vm.recesses.map((recess) => <div key={recess.id} className="grid grid-cols-[minmax(0,1fr)_96px_36px] items-end gap-2">
            <label className="block"><FieldLabel>Receso después {blockLabel}</FieldLabel><input type="number" min="1" inputMode="numeric" value={recess.afterBlock} onChange={(event) => vm.setRecesses((current) => current.map((item) => item.id === recess.id ? { ...item, afterBlock: event.target.value } : item))} className={inputClass} /></label>
            <label className="block"><FieldLabel>Minutos</FieldLabel><input type="number" min="1" inputMode="numeric" value={recess.minutes} onChange={(event) => vm.setRecesses((current) => current.map((item) => item.id === recess.id ? { ...item, minutes: event.target.value } : item))} className={inputClass} /></label>
            <button type="button" onClick={() => vm.setRecesses((current) => current.filter((item) => item.id !== recess.id))} aria-label="Quitar receso" className="flex h-10 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-muted)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"><X size={15} /></button>
          </div>)}
          <Button size="sm" variant="ghost" icon={Coffee} onClick={() => vm.setRecesses((current) => [...current, { id: Date.now(), afterBlock: '3', minutes: '60' }])}>Agregar receso</Button>
          {vm.recesses.length > 0 && <p className="text-xs leading-[18px] text-[var(--ax-muted)]">Después de un receso el siguiente partido empieza al terminar el receso, sin sumar el intervalo.</p>}
        </div>

        {vm.teamCount < 2 && <Notice tone="warning" icon={CircleAlert}>El torneo todavía no tiene equipos suficientes. Inscribe al menos 2 equipos en una división (pestaña Equipos y plantillas) para generar el fixture.</Notice>}
        {vm.teamCount >= 2 && mode === 'automatic' && !vm.pool.length && <Notice icon={Info}>Todos los partidos de la liga ya tienen fecha. No hay nada nuevo que generar.</Notice>}
        {(error || preview.issue) && <Notice tone="danger" icon={CircleAlert}>{error || preview.issue}</Notice>}
        {vm.queued && !error && <Notice tone="success" icon={Info}>{vm.queued}. Quedó en la barra de cambios sin guardar: confírmalo con tu contraseña.</Notice>}
        <Button variant="primary" icon={Wand2} disabled={!preview.dates.length || Boolean(preview.issue)} onClick={() => vm.queue(preview.dates, `${preview.dates.length} fecha${preview.dates.length === 1 ? '' : 's'} con ${vm.totalPreviewMatches} partidos`)} className="w-full">
          {mode === 'automatic' ? (preview.dates.length ? `Generar ${preview.dates.length} fecha${preview.dates.length === 1 ? '' : 's'}` : 'Nada por generar') : `Crear fecha con ${vm.manualPairings.length} partido${vm.manualPairings.length === 1 ? '' : 's'}`}
        </Button>
      </div>
    </Card>
  )
}
