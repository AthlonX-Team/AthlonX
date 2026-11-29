import { addDays, dayKey, formatDayLabel, formatTime, monthGridDays, startOfDay, startOfWeek, FeedItem } from '../../../../lib/athlete-calendar'
import { colorOf } from '../utils'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'
import type { createAthleteSaveEditor } from './save-editor'
import type { createAthleteDraftActions } from './draft-actions'
import type { createAthleteOpenNew } from './open-new'

export function createAthleteRender(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions> &
    ReturnType<typeof createAthleteSaveEditor> &
    ReturnType<typeof createAthleteDraftActions> &
    ReturnType<typeof createAthleteOpenNew>
) {
  const { anchor, byDay, items, setAnchor, setSelected, setView, view, visible } = ctx

  function ItemButton({ item }: { item: FeedItem }) {
    const time = item.all_day ? 'Todo el día' : `${formatTime(item.starts_at)} – ${formatTime(item.ends_at)}`
    return (
      <button
        type="button"
        onClick={() => setSelected(item)}
        className="flex w-full flex-col gap-0.5 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-3 py-2 text-left hover:border-[var(--ax-line-strong)]"
      >
        <span className="text-[11px] font-semibold uppercase tracking-[.12em]" style={{ color: colorOf(item) }}>
          {time}
        </span>
        <span className="text-sm font-semibold text-[var(--ax-text)] [overflow-wrap:anywhere]">{item.title}</span>
      </button>
    )
  }

  // Chip de evento: color del tipo, fondo tintado y hora.
  function EventChip({ item }: { item: FeedItem }) {
    const color = colorOf(item)
    return (
      <button
        type="button"
        onClick={() => setSelected(item)}
        className="flex h-5 w-full items-center rounded-[6px] px-1.5 text-left text-[11px] font-medium"
        style={{ color, background: `${color}29` }}
      >
        <span className="truncate" title={item.all_day ? item.title : `${formatTime(item.starts_at)} · ${item.title}`}>
          {item.title}
        </span>
      </button>
    )
  }

  function renderMonth() {
    const days = monthGridDays(anchor)
    const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
    return (
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-7">
            {weekdays.map((d) => (
              <p key={d} className="px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">
                {d}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-7 border-l border-t border-[var(--ax-line)]">
            {days.map((day) => {
              const key = dayKey(day)
              const list = byDay.get(key) ?? []
              const outside = day.getMonth() !== anchor.getMonth()
              const isToday = key === dayKey(new Date())
              return (
                <div key={key} className={`flex min-h-[112px] flex-col gap-1 border-b border-r border-[var(--ax-line)] bg-[var(--ax-surface)] p-[7px] ${outside ? 'opacity-50' : ''}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setAnchor(startOfDay(day))
                      setView('dia')
                    }}
                    className={[
                      'flex h-[26px] w-[26px] items-center justify-center rounded-full text-[13px] font-semibold',
                      isToday ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'text-[var(--ax-text)]',
                    ].join(' ')}
                  >
                    {day.getDate()}
                  </button>
                  {list.slice(0, 2).map((item) => (
                    <EventChip key={item.id + item.starts_at} item={item} />
                  ))}
                  {list.length > 2 && <span className="text-[11px] text-[var(--ax-muted)]">+{list.length - 2} más</span>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  function renderBody() {
    if (view === 'mes') return renderMonth()
    if (view === 'semana') {
      return (
        <div className="grid gap-3 md:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(anchor), i)).map((day) => {
            const list = byDay.get(dayKey(day)) ?? []
            return (
              <div key={dayKey(day)} className="flex min-w-0 flex-col gap-2">
                <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">{day.toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric' })}</p>
                {list.length === 0 ? <p className="text-xs text-[var(--ax-muted)]">Sin actividades</p> : list.map((item) => <ItemButton key={item.id + item.starts_at} item={item} />)}
              </div>
            )
          })}
        </div>
      )
    }
    if (view === 'dia') {
      const list = byDay.get(dayKey(anchor)) ?? []
      return list.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">No hay actividades este día.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {list.map((item) => (
            <ItemButton key={item.id + item.starts_at} item={item} />
          ))}
        </div>
      )
    }
    if (view === 'agenda') {
      const groups = [...byDay.entries()]
      return groups.length === 0 ? (
        <p className="text-sm text-[var(--ax-muted)]">No hay actividades en los próximos 60 días.</p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map(([key, list]) => (
            <div key={key} className="flex flex-col gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">{formatDayLabel(new Date(list[0].starts_at))}</p>
              {list.map((item) => (
                <ItemButton key={item.id + item.starts_at} item={item} />
              ))}
            </div>
          ))}
        </div>
      )
    }
    return visible.length === 0 ? (
      <p className="text-sm text-[var(--ax-muted)]">No hay actividades en los próximos 60 días.</p>
    ) : (
      <ol className="relative flex flex-col gap-4 border-l border-[var(--ax-line)] pl-6">
        {visible.map((item) => (
          <li key={item.id + item.starts_at} className="relative">
            <span className="absolute -left-[31px] top-2 h-3 w-3 rounded-full" style={{ background: colorOf(item) }} aria-hidden="true" />
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">
              {new Date(item.starts_at).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })} · {formatTime(item.starts_at)}
            </p>
            <ItemButton item={item} />
          </li>
        ))}
      </ol>
    )
  }

  return {
    ItemButton,
    EventChip,
    renderMonth,
    renderBody,
  }
}
