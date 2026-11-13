import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarLegend } from '../../../calendar-legend';
import { eventIndicator, eventOption, eventOverlapsDay, formatEventTime, isSameDay, weekDays } from '../../../utils';
import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm';

export function LegacyteamcalendarpageBlock4({ vm }: { vm: LegacyteamcalendarpageVm }) {
  const { monthCursor, setSelectedEvent, loading, visibleEvents, calendarDays, changeMonth, goToToday, monthLabel } = vm
  return (
    <>
      <section className="min-w-0 rounded-3xl border border-[#29485d] bg-[#0b1d2c] p-4 sm:p-6 lg:p-8">
                  <div className="flex flex-col justify-between gap-4 border-b border-[#1f4057] pb-6 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">
                        Agenda mensual
                      </p>
                      <h2 className="mt-2 font-display text-3xl uppercase sm:text-4xl">
                        {monthLabel}
                      </h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={goToToday}
                        className="cursor-pointer rounded-lg border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300 transition hover:border-[#b4ff45] hover:text-white"
                      >
                        Hoy
                      </button>
                      <button
                        type="button"
                        onClick={() => changeMonth(-1)}
                        aria-label="Mes anterior"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#31556b] text-slate-300 transition hover:border-[#b4ff45] hover:text-[#b4ff45]"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => changeMonth(1)}
                        aria-label="Mes siguiente"
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#31556b] text-slate-300 transition hover:border-[#b4ff45] hover:text-[#b4ff45]"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
      
                  <CalendarLegend />
      
                  {loading ? (
                    <div className="flex min-h-[520px] items-center justify-center text-sm text-slate-400">
                      Cargando calendario...
                    </div>
                  ) : (
                    <div className="mt-6 overflow-x-auto">
                      <div className="min-w-[760px]">
                        <div className="grid grid-cols-7 border-b border-[#29485d]">
                          {weekDays.map((day) => (
                            <div key={day} className="px-3 pb-3 text-center text-xs font-bold uppercase tracking-[.16em] text-slate-500">
                              {day}
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-7 overflow-hidden rounded-b-2xl border-l border-t border-[#29485d]">
                          {calendarDays.map((day) => {
                            const dayEvents = visibleEvents.filter((event) => eventOverlapsDay(event, day))
                            const isCurrentMonth = day.getMonth() === monthCursor.getMonth()
                            const isToday = isSameDay(day, new Date())
                            return (
                              <div
                                key={day.toISOString()}
                                className={`min-h-[132px] border-b border-r border-[#29485d] p-2 ${isCurrentMonth ? 'bg-[#0b1d2c]' : 'bg-[#07131e]/60'} ${isToday ? 'bg-[#b4ff45]/[.06]' : ''}`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-[#b4ff45] text-[#07131e]' : isCurrentMonth ? 'text-slate-200' : 'text-slate-600'}`}>
                                    {day.getDate()}
                                  </span>
                                  {dayEvents.length > 0 && <span className="text-[10px] text-slate-500">{dayEvents.length}</span>}
                                </div>
                                <div className="mt-2 space-y-1">
                                  {dayEvents.slice(0, 3).map((event) => {
                                    const option = eventOption(event.event_type)
                                    const indicator = eventIndicator(event)
                                    const Icon = option.icon
                                    return (
                                      <button
                                        key={event.id}
                                        type="button"
                                        onClick={() => setSelectedEvent(event)}
                                        className="flex w-full cursor-pointer items-center gap-1.5 truncate rounded-md border border-white/10 bg-[#122b3d] px-2 py-1.5 text-left text-[11px] font-semibold text-slate-200 transition hover:border-[#b4ff45]/60 hover:text-white"
                                      >
                                        <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${indicator.dotClass}`} aria-label={indicator.label} />
                                        <Icon size={12} className={`shrink-0 ${option.color}`} />
                                        <span className="truncate">
                                          {!event.all_day && <span className="mr-1 text-slate-500">{formatEventTime(event)}</span>}
                                          {event.title}
                                        </span>
                                      </button>
                                    )
                                  })}
                                  {dayEvents.length > 3 && (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedEvent(dayEvents[3])}
                                      className="cursor-pointer px-2 text-[11px] font-bold text-[#b4ff45] hover:text-white"
                                    >
                                      +{dayEvents.length - 3} más
                                    </button>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </section>
    </>
  )
}
