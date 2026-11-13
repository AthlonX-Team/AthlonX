'use client'

import { CircleAlert, Info, Wand2 } from 'lucide-react'
import { Button, Card, CardHeader, cx, FieldLabel, inputClass, Notice, Select } from '../../../mi-equipo/ui'
import { DateField, Switch } from '../../../mi-perfil/ui'
import { dateLabel } from '../utils'
import type { LeagueVm } from './use-league-generator'
import { LeagueConfigManual } from './league-config-manual'
import { LeagueConfigRecesses } from './league-config-recesses'

const numberField = (label: string, value: number, onChange: (value: number) => void, min: number, max: number) => (
  <label className="block min-w-0">
    <FieldLabel>{label}</FieldLabel>
    <input type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} className={inputClass} />
  </label>
)

// Tarjeta de configuración: partidos por fecha, horarios, recesos y avisos. Genera o crea la fecha.
export function LeagueConfigCard({ vm }: { vm: LeagueVm }) {
  const { mode, settings, update, preview, custom, firstDate, dateLimits } = vm
  const blockLabel = settings.courts > 1 ? 'de la tanda' : 'del partido'
  const { error } = vm
  const modeText = mode === 'automatic' ? 'Las fechas se crean solas hasta completar la liga.' : 'Una fecha con los partidos que elijas.'
  const courtsText = `${settings.courts} cancha${settings.courts === 1 ? '' : 's'}, según la configuración del torneo.`
  return (
    <Card labelledBy="league-config">
      <CardHeader id="league-config" title={mode === 'automatic' ? 'Partidos y horarios' : 'Enfrentamientos'} subtitle={`${modeText} ${courtsText}`} />
      <div className="mt-5 space-y-4">
        {mode === 'automatic' && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <FieldLabel>Partidos por fecha</FieldLabel>
              <input
                type="number"
                min="1"
                inputMode="numeric"
                value={vm.matchesPerDate}
                placeholder={String(vm.suggested)}
                onChange={(event) => vm.setMatchesPerDate(event.target.value)}
                className={inputClass}
              />
            </label>
            <Select
              label="Máximo por equipo en una fecha"
              value={vm.maxPerTeam}
              onChange={vm.setMaxPerTeam}
              options={['1', '2', '3', '4'].map((value) => ({ value, label: `${value} partido${value === '1' ? '' : 's'}` }))}
            />
          </div>
        )}
        {mode === 'manual' && <LeagueConfigManual vm={vm} />}

        <div className="flex items-start justify-between gap-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--ax-text)]">Permitir partidos seguidos</p>
            <p className="mt-0.5 text-xs leading-[18px] text-[var(--ax-muted)]">
              {vm.allowBackToBack
                ? 'Un equipo puede jugar dos partidos uno tras otro.'
                : `Cada equipo descansa al menos un partido entre los suyos.${settings.courts > 1 ? ' Si hace falta, una cancha queda libre en esa tanda.' : ''}`}
            </p>
          </div>
          <Switch label="Permitir partidos seguidos" checked={vm.allowBackToBack} onChange={vm.setAllowBackToBack} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={mode === 'automatic' ? 'col-span-2' : ''}>
            <DateField label={mode === 'automatic' ? 'Día de la primera fecha' : 'Día de la fecha'} value={firstDate} onChange={vm.setFirstDate} min={dateLimits.min} max={dateLimits.max} />
          </div>
          {mode === 'automatic' && (
            <div className="col-span-2">
              <Select
                label="¿Cada cuánto se juega una fecha?"
                value={vm.daysBetween}
                onChange={vm.setDaysBetween}
                options={[
                  { value: '7', label: 'Cada semana' },
                  { value: '14', label: 'Cada 2 semanas' },
                  { value: '1', label: 'Todos los días (días seguidos)' },
                  { value: 'custom', label: 'Personalizado (eliges cada día)' },
                ]}
              />
              {custom && preview.dates.length > 1 && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {preview.dates.slice(1).map((date, offset) => (
                    <DateField
                      key={offset + 1}
                      label={`Día de la fecha ${offset + 2}`}
                      value={date.calendarDate || ''}
                      onChange={(value) => vm.setCustomDates((current) => ({ ...current, [offset + 1]: value }))}
                      min={firstDate || dateLimits.min}
                      max={dateLimits.max}
                    />
                  ))}
                </div>
              )}
              {custom && preview.dates.some((date, index) => index > 0 && (date.calendarDate || '') <= (preview.dates[index - 1].calendarDate || '')) && (
                <p className="mt-2 text-xs font-medium text-[var(--ax-warning-text)]">Hay fechas en el mismo día o antes de la anterior. Revisa el orden.</p>
              )}
              {!custom && firstDate && preview.dates.length > 1 && (
                <p className="mt-1.5 text-xs text-[var(--ax-muted)]">
                  {preview.dates
                    .slice(0, 3)
                    .map((date, index) => `Fecha ${index + 1}: ${dateLabel(date.calendarDate)}`)
                    .join(' · ')}
                  {preview.dates.length > 3 ? ' …' : ''}
                </p>
              )}
            </div>
          )}
          <label className="block">
            <FieldLabel>Primer partido</FieldLabel>
            <input type="time" value={vm.firstTime} onChange={(event) => vm.setFirstTime(event.target.value)} className={cx(inputClass, 'cursor-pointer')} />
          </label>
          {numberField('Minutos por tiempo', settings.halfMinutes, (value) => update({ halfMinutes: value }), 1, 60)}
          {numberField('Medio tiempo (min)', settings.halftimeMinutes, (value) => update({ halftimeMinutes: value }), 0, 30)}
          {numberField('Intervalo entre partidos', settings.intervalMinutes, (value) => update({ intervalMinutes: value }), 0, 120)}
        </div>

        <LeagueConfigRecesses vm={vm} blockLabel={blockLabel} />

        {vm.teamCount < 2 && (
          <Notice tone="warning" icon={CircleAlert}>
            El torneo todavía no tiene equipos suficientes. Inscribe al menos 2 equipos en una división (pestaña Equipos y plantillas) para generar el fixture.
          </Notice>
        )}
        {vm.teamCount >= 2 && mode === 'automatic' && !vm.pool.length && <Notice icon={Info}>Todos los partidos de la liga ya tienen fecha. No hay nada nuevo que generar.</Notice>}
        {(error || preview.issue) && <Notice tone="danger" icon={CircleAlert}>{error || preview.issue}</Notice>}
        {vm.queued && !error && (
          <Notice tone="success" icon={Info}>
            {vm.queued}. Quedó en la barra de cambios sin guardar: confírmalo con tu contraseña.
          </Notice>
        )}
        <Button
          variant="primary"
          icon={Wand2}
          disabled={!preview.dates.length || Boolean(preview.issue)}
          onClick={() => vm.queue(preview.dates, `${preview.dates.length} fecha${preview.dates.length === 1 ? '' : 's'} con ${vm.totalPreviewMatches} partidos`)}
          className="w-full"
        >
          {mode === 'automatic'
            ? preview.dates.length
              ? `Generar ${preview.dates.length} fecha${preview.dates.length === 1 ? '' : 's'}`
              : 'Nada por generar'
            : `Crear fecha con ${vm.manualPairings.length} partido${vm.manualPairings.length === 1 ? '' : 's'}`}
        </Button>
      </div>
    </Card>
  )
}
