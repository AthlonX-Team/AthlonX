import { CalendarDays, Clock3 } from 'lucide-react';
import { EventDetails } from '../../../event-details/event-details';
import { eventIndicator, eventOption, formatEventDate, formatTimeRange } from '../../../utils';
import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm';

export function LegacyteamcalendarpageBlock5({ vm }: { vm: LegacyteamcalendarpageVm }) {
  const { setMonthCursor, selectedEvent, setSelectedEvent, saving, upcomingEvents, canManageEvent, updateEvent, deleteEvent } = vm
  return (
    <>
      <aside className="space-y-6">
                  <section className="rounded-3xl border border-[#29485d] bg-[#0b1d2c] p-6">
                    <div className="flex items-center justify-between gap-3 border-b border-[#1f4057] pb-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Agenda</p>
                        <h2 className="mt-2 font-display text-2xl uppercase">Próximas actividades</h2>
                      </div>
                      <CalendarDays className="text-[#b4ff45]" size={26} />
                    </div>
                    <div className="mt-5 space-y-3">
                      {upcomingEvents.length ? upcomingEvents.map((event) => (
                        <button
                          key={event.id}
                          type="button"
                          onClick={() => {
                            setSelectedEvent(event)
                            setMonthCursor(new Date(new Date(event.starts_at).getFullYear(), new Date(event.starts_at).getMonth(), 1))
                          }}
                          className="w-full cursor-pointer rounded-2xl border border-[#29485d] bg-[#07131e] p-4 text-left transition hover:border-[#b4ff45]/60"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 rounded-lg bg-[#b4ff45]/10 p-2 text-[#b4ff45]">
                              {(() => {
                                const Icon = eventOption(event.event_type).icon
                                return <Icon size={17} />
                              })()}
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate font-bold text-white">{event.title}</span>
                              <span className="mt-1 block text-xs capitalize text-slate-400">{formatEventDate(event)}</span>
                              <span className="mt-1 flex items-center gap-1 text-xs text-[#b4ff45]"><Clock3 size={13} />{formatTimeRange(event)}</span>
                               <span className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                                <span className={`h-1.5 w-1.5 rounded-full ${eventIndicator(event).dotClass}`} />
                                 {event.source_name}{event.division_name ? ` · ${event.division_name}` : ''}
                              </span>
                            </span>
                          </div>
                        </button>
                      )) : (
                        <div className="rounded-2xl border border-dashed border-[#31556b] p-5 text-sm leading-6 text-slate-400">
                          No hay próximas actividades registradas.
                        </div>
                      )}
                    </div>
                  </section>
      
                  {selectedEvent && (
                    <EventDetails
                      event={selectedEvent}
                      canManage={canManageEvent(selectedEvent)}
                      saving={saving}
                      onClose={() => setSelectedEvent(null)}
                      onSave={updateEvent}
                      onDelete={deleteEvent}
                    />
                  )}
                </aside>
    </>
  )
}
