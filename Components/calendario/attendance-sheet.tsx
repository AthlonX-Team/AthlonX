'use client'

import { Check, ClipboardCheck, Clock, Info } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  attendanceStates,
  changedMarks,
  countMarks,
  draftFrom,
  markAllPresent,
  responseLabels,
  type AttendanceSheet,
  type AttendanceStatus,
  type Draft,
  type MyAttendance,
} from '../../lib/team-attendance'
import { Avatar, Badge, Button, FieldLabel, Notice, cx, inputClass } from '../mi-equipo/ui'
import { LockedFeature } from '../organizacion/plan-ui/locked-feature'

// Colores de cada estado marcado (tokens del panel). Sin marcar, los botones quedan neutros.
const selectedTone: Record<AttendanceStatus, string> = {
  presente: 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]',
  ausente: 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]',
  tarde: 'border-[var(--ax-warning-text)] bg-[var(--ax-warning-soft)] text-[var(--ax-warning-text)]',
  justificado: 'border-[var(--ax-text)] bg-[var(--ax-surface-raised)] font-bold text-[var(--ax-text)]',
}
const badgeTone: Record<AttendanceStatus, 'success' | 'danger' | 'warning' | 'neutral'> = { presente: 'success', ausente: 'danger', tarde: 'warning', justificado: 'neutral' }

// "1 ausente", "2 ausentes".
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
const dateTime = (iso: string) => new Intl.DateTimeFormat('es-PA', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))

// Cuatro botones para un jugador. Es un grupo de radio: un estado o ninguno.
function StateButtons({ name, value, disabled, onChange }: { name: string; value: AttendanceStatus | null; disabled: boolean; onChange: (status: AttendanceStatus | null) => void }) {
  return (
    <div role="radiogroup" aria-label={`Asistencia de ${name}`} className="grid grid-cols-4 gap-1.5 sm:flex sm:flex-wrap">
      {attendanceStates.map((state) => {
        const on = value === state.id
        return (
          <button
            key={state.id}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={disabled}
            // Volver a tocar el estado marcado lo quita.
            onClick={() => onChange(on ? null : state.id)}
            className={cx(
              'inline-flex h-11 cursor-pointer items-center justify-center rounded-[10px] border px-2 text-[13px] font-semibold transition-colors duration-150 sm:h-9 sm:px-3',
              'disabled:cursor-not-allowed disabled:opacity-60',
              on ? selectedTone[state.id] : 'border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)]'
            )}
          >
            <span className="sm:hidden">{state.short}</span>
            <span className="hidden sm:inline">{state.label}</span>
          </button>
        )
      })}
    </div>
  )
}

// Pasar lista de una fecha del evento. Solo aparece para quien puede pasarla (cuenta del equipo, directivos, entrenadores
// y quienes tengan el permiso). Sin Equipo Pro, muestra qué se gana. El jugador ve su propia marca con <MyAttendanceNote>.
export function AttendanceSheetPanel({ eventId, startsAt }: { eventId: string; startsAt: string }) {
  const [sheet, setSheet] = useState<AttendanceSheet | null>(null)
  const [draft, setDraft] = useState<Draft>({})
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.rpc('team_attendance_sheet', { p_event: eventId, p_start: startsAt })
    // Si la base no puede armar la lista (fecha que no es del evento, evento borrado), el panel no se muestra.
    if (error) return setSheet(null)
    const next = data as AttendanceSheet
    setSheet(next)
    setDraft(draftFrom(next.players ?? []))
  }, [eventId, startsAt])

  useEffect(() => {
    setOpen(false)
    setMessage(null)
    setNotes({})
    void load()
  }, [load])

  const players = useMemo(() => sheet?.players ?? [], [sheet])
  const counts = countMarks(draft)
  const changes = changedMarks(players, draft)
  const editable = Boolean(sheet?.editable)

  if (!sheet || !sheet.can_take) return null

  if (!sheet.pro) {
    return (
      <div className="mt-5">
        <FieldLabel>Pasar lista</FieldLabel>
        <LockedFeature label="Marca presentes, ausentes, tardanzas y justificados" />
      </div>
    )
  }

  async function save() {
    if (!supabase || !changes.length) return
    setSaving(true)
    setMessage(null)
    const { error } = await supabase.rpc('team_save_attendance', { p_event: eventId, p_start: startsAt, p_marks: changes })
    setSaving(false)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: 'Lista guardada.' })
    await load()
  }

  const set = (userId: string, patch: Partial<Draft[string]>) => setDraft((current) => ({ ...current, [userId]: { ...current[userId], ...patch } }))

  return (
    <section aria-labelledby={`lista-${eventId}`} className="mt-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <FieldLabel>
            <span id={`lista-${eventId}`}>Pasar lista</span>
          </FieldLabel>
          <p className="text-[13px] text-[var(--ax-muted)]">
            {counts.presente + counts.ausente + counts.tarde + counts.justificado > 0
              ? [plural(counts.presente, 'presente', 'presentes'), plural(counts.ausente, 'ausente', 'ausentes'), `${counts.tarde} tarde`, plural(counts.justificado, 'justificado', 'justificados')].join(' · ')
              : 'Todavía no se pasó lista en esta fecha.'}
          </p>
        </div>
        <Button variant={open ? 'secondary' : 'primary'} icon={ClipboardCheck} onClick={() => setOpen((value) => !value)} aria-expanded={open}>
          {open ? 'Cerrar lista' : 'Pasar lista'}
        </Button>
      </div>

      {open && (
        <div className="space-y-4 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success">{plural(counts.presente, 'presente', 'presentes')}</Badge>
            <Badge tone="danger">{plural(counts.ausente, 'ausente', 'ausentes')}</Badge>
            <Badge tone="warning">{counts.tarde} tarde</Badge>
            <Badge>{plural(counts.justificado, 'justificado', 'justificados')}</Badge>
            <span className="text-[13px] text-[var(--ax-muted)]">{counts.sinMarcar} sin marcar</span>
            <span className="flex-1" />
            {editable && counts.sinMarcar > 0 && (
              <Button size="sm" icon={Check} onClick={() => setDraft(markAllPresent)}>
                Marcar todos presentes
              </Button>
            )}
          </div>

          <Notice tone={editable ? 'neutral' : 'warning'} icon={editable ? Info : Clock}>
            {editable
              ? `Después del plazo, solo la cuenta del equipo puede corregir la lista. Plazo: hasta el ${dateTime(sheet.window_to!)}`
              : sheet.window_from && new Date(sheet.window_from) > new Date()
                ? `La lista se abre el ${dateTime(sheet.window_from)} (1 hora antes del evento).`
                : 'El plazo para pasar lista terminó. Solo la cuenta del equipo puede corregirla.'}
          </Notice>

          {players.length === 0 ? (
            <p className="text-sm text-[var(--ax-muted)]">No hay jugadores para este evento.</p>
          ) : (
            <ul className="divide-y divide-[var(--ax-line)] overflow-hidden rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
              {players.map((player) => {
                const mark = draft[player.user_id] ?? { status: null, note: '' }
                const response = player.response ? responseLabels[player.response] : null
                const meta = [player.shirt != null ? `#${player.shirt}` : null, player.position].filter(Boolean).join(' · ')
                const showNote = notes[player.user_id] || Boolean(mark.note)
                return (
                  <li key={player.user_id} className="flex flex-col gap-3 px-4 py-3 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 items-center gap-3 lg:w-64 lg:shrink-0">
                      <Avatar name={player.name} src={player.avatar} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-[var(--ax-text)]">{player.name}</span>
                        {meta && <span className="block truncate text-xs text-[var(--ax-muted)]">{meta}</span>}
                      </span>
                      <span className="lg:hidden">
                        <Badge tone={response?.tone ?? 'neutral'} dot={false}>
                          {response?.label ?? 'Sin respuesta'}
                        </Badge>
                      </span>
                    </div>
                    {/* En escritorio la respuesta va en su propia columna; en móvil, junto al nombre. */}
                    <span className="hidden w-28 shrink-0 lg:block">
                      <Badge tone={response?.tone ?? 'neutral'} dot={false}>
                        {response?.label ?? 'Sin respuesta'}
                      </Badge>
                    </span>
                    <StateButtons name={player.name} value={mark.status} disabled={!editable} onChange={(status) => set(player.user_id, { status })} />
                    <div className="min-w-0 flex-1">
                      {showNote ? (
                        <input
                          value={mark.note}
                          maxLength={200}
                          disabled={!editable}
                          onChange={(event) => set(player.user_id, { note: event.target.value })}
                          aria-label={`Nota de ${player.name}`}
                          placeholder="Ej.: llegó 6:20 p. m."
                          className={cx(inputClass, 'h-9 text-[13px]')}
                        />
                      ) : (
                        editable && (
                          <button
                            type="button"
                            onClick={() => setNotes((current) => ({ ...current, [player.user_id]: true }))}
                            className="cursor-pointer text-[13px] font-medium text-[var(--ax-muted)] hover:text-[var(--ax-accent-text)]"
                          >
                            + Agregar nota
                          </button>
                        )
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {message && (
            <Notice tone={message.tone} icon={message.tone === 'success' ? Check : Info}>
              {message.text}
            </Notice>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-[13px] text-[var(--ax-muted)]">
              {sheet.last_edit ? `Última edición: ${sheet.last_edit.by} · ${dateTime(sheet.last_edit.at)}` : 'Sin cambios guardados todavía.'}
            </p>
            {editable && (
              <div className="flex gap-2">
                <Button
                  disabled={!changes.length || saving}
                  onClick={() => {
                    setDraft(draftFrom(players))
                    setMessage(null)
                  }}
                >
                  Descartar
                </Button>
                <Button variant="primary" disabled={!changes.length || saving} onClick={() => void save()}>
                  {saving ? 'Guardando…' : changes.length ? `Guardar lista (${changes.length})` : 'Guardar lista'}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

// Lo que ve el jugador: su propia asistencia en esa fecha, si ya se pasó lista.
export function MyAttendanceNote({ eventId, startsAt }: { eventId: string; startsAt: string }) {
  const [mine, setMine] = useState<MyAttendance>(null)
  useEffect(() => {
    let active = true
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.rpc('team_my_attendance', { p_event: eventId, p_start: startsAt })
      if (active) setMine((data as MyAttendance) ?? null)
    })()
    return () => {
      active = false
    }
  }, [eventId, startsAt])
  if (!mine) return null
  const label = attendanceStates.find((state) => state.id === mine.status)?.label ?? mine.status
  return (
    <div className="mt-3 flex flex-col gap-1.5 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Tu asistencia</span>
        <Badge tone={badgeTone[mine.status]}>{label}</Badge>
      </div>
      {mine.note && <p className="text-sm font-semibold text-[var(--ax-text)]">{mine.note}</p>}
      <p className="text-xs text-[var(--ax-muted)]">
        Marcado por {mine.by} · {dateTime(mine.at)}
      </p>
    </div>
  )
}
