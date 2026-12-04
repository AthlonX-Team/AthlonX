'use client'

import { Check, ChevronDown, ClipboardCheck, Clock, Info, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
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
import { Avatar, Badge, Button, FieldLabel, Notice, cx, inputClass, useDismiss } from '../mi-equipo/ui'
import { focusRing } from '../mi-equipo/ui/utils'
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

// Punto de color de cada estado en el menú.
const dotTone: Record<AttendanceStatus, string> = {
  presente: 'bg-[var(--ax-accent-text)]',
  ausente: 'bg-[var(--ax-danger-text)]',
  tarde: 'bg-[var(--ax-warning-text)]',
  justificado: 'bg-[var(--ax-text)]',
}

// Un solo botón por jugador: muestra el estado marcado (o "Marcar") y despliega un menú con los cuatro estados.
// Ocupa poco ancho, así la fila cabe en el detalle del evento del calendario.
function StateMenu({ name, value, disabled, onChange }: { name: string; value: AttendanceStatus | null; disabled: boolean; onChange: (status: AttendanceStatus | null) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = () => setOpen(false)
  useDismiss(ref, open, close)
  const current = attendanceStates.find((state) => state.id === value)
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Asistencia de ${name}: ${current?.label ?? 'sin marcar'}`}
        disabled={disabled}
        onClick={() => setOpen((state) => !state)}
        className={cx(
          'inline-flex h-10 w-[9.5rem] cursor-pointer items-center justify-between gap-2 rounded-[10px] border px-3 text-[13px] font-semibold transition-colors duration-150',
          'disabled:cursor-not-allowed disabled:opacity-60',
          focusRing,
          current ? selectedTone[current.id] : 'border-dashed border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)]'
        )}
      >
        <span className="truncate">{current?.label ?? 'Marcar'}</span>
        <ChevronDown size={15} aria-hidden="true" className={cx('shrink-0 transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={`Asistencia de ${name}`}
          className="ax-drop-in absolute right-0 top-full z-40 mt-1.5 w-48 rounded-xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-1.5 shadow-[var(--ax-shadow-pop)]"
        >
          {attendanceStates.map((state) => (
            <button
              key={state.id}
              type="button"
              role="menuitemradio"
              aria-checked={value === state.id}
              onClick={() => {
                close()
                onChange(state.id)
              }}
              className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-[var(--ax-text)] transition-colors duration-100 hover:bg-[var(--ax-hover)]"
            >
              <span aria-hidden="true" className={cx('h-2 w-2 shrink-0 rounded-full', dotTone[state.id])} />
              <span className="flex-1">{state.label}</span>
              {value === state.id && <Check size={15} aria-hidden="true" className="text-[var(--ax-accent-text)]" />}
            </button>
          ))}
          {value && (
            <>
              <div className="my-1 h-px bg-[var(--ax-line)]" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  close()
                  onChange(null)
                }}
                className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-[var(--ax-text-secondary)] transition-colors duration-100 hover:bg-[var(--ax-hover)]"
              >
                <X size={15} aria-hidden="true" className="shrink-0" />
                Quitar marca
              </button>
            </>
          )}
        </div>
      )}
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
            // Sin overflow-hidden: recortaría el menú de estados.
            <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
              {players.map((player) => {
                const mark = draft[player.user_id] ?? { status: null, note: '' }
                const response = player.response ? responseLabels[player.response] : null
                const meta = [player.shirt != null ? `#${player.shirt}` : null, player.position].filter(Boolean).join(' · ')
                const showNote = notes[player.user_id] || Boolean(mark.note)
                return (
                  // La fila se acomoda al ancho: nombre a la izquierda; respuesta, estado y nota a la derecha (o debajo si no caben).
                  <li key={player.user_id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                    <div className="flex min-w-0 flex-1 basis-[11rem] items-center gap-3">
                      <Avatar name={player.name} src={player.avatar} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold text-[var(--ax-text)]">{player.name}</span>
                        {/* Lo que respondió antes del evento, junto al dorsal y la posición. */}
                        <span className="mt-1 flex min-w-0 items-center gap-2">
                          <Badge tone={response?.tone ?? 'neutral'} dot={false} className="h-5 px-2 text-[11px]">
                            {response?.label ?? 'Sin respuesta'}
                          </Badge>
                          {meta && <span className="min-w-0 truncate text-xs text-[var(--ax-muted)]">{meta}</span>}
                        </span>
                      </span>
                    </div>
                    <div className="ml-auto flex items-center gap-1">
                      <StateMenu name={player.name} value={mark.status} disabled={!editable} onChange={(status) => set(player.user_id, { status })} />
                      {/* Hueco de ancho fijo: con la nota abierta, el botón de estado sigue alineado con las demás filas. */}
                      {editable && (
                        <span className="w-16 shrink-0">
                          {!showNote && (
                            <button
                              type="button"
                              aria-label={`Agregar nota a ${player.name}`}
                              onClick={() => setNotes((current) => ({ ...current, [player.user_id]: true }))}
                              className={cx('h-10 w-full cursor-pointer rounded-[10px] text-[13px] font-medium text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-accent-text)]', focusRing)}
                            >
                              + Nota
                            </button>
                          )}
                        </span>
                      )}
                    </div>
                    {showNote && (
                      <input
                        value={mark.note}
                        maxLength={200}
                        disabled={!editable}
                        onChange={(event) => set(player.user_id, { note: event.target.value })}
                        aria-label={`Nota de ${player.name}`}
                        placeholder="Ej.: llegó 6:20 p. m."
                        className={cx(inputClass, 'h-9 basis-full text-[13px]')}
                      />
                    )}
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
