import { Plus, Trash2, FileDown } from 'lucide-react'
import { calendarDateForFixture, calendarDateLabel } from '../utils-2'
import { timeLabel } from '../utils'
import type { FixturesVm } from '../../_hooks/fixtures-vm'

export function FixturesList({ vm }: { vm: FixturesVm }) {
  const {
    busy,
    canManage,
    deleteFixture,
    deleteMatch,
    fixtureDates,
    fixtureMatches,
    lockedDates,
    openManualMatch,
    printFixture,
    setFixtureMatches,
    setFixtureSaved,
    startDate,
    updateFixtureDate,
    updateMatchTime,
  } = vm
  return (
    <>
      {fixtureDates.length > 0 && (
        <div className="mt-6 space-y-4">
          {fixtureDates.map((fixture) => {
            const dateNumber = fixture.date
            const dateMatches = fixtureMatches.filter((match) => match.date === dateNumber)
            const isSaved = lockedDates.has(dateNumber)
            const fixtureDate = fixture.calendarDate ?? dateMatches[0]?.calendarDate ?? calendarDateForFixture(startDate, dateNumber)
            return (
              <article key={dateNumber} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-bold">Fecha {dateNumber}</h3>
                    {canManage && !isSaved ? (
                      <input
                        type="date"
                        value={fixtureDate ?? ''}
                        disabled={busy}
                        onChange={(event) => updateFixtureDate(fixture, event.target.value)}
                        className="mt-1 rounded-lg border border-slate-300 px-2 py-1 text-sm font-semibold text-[#4c8500] disabled:cursor-not-allowed disabled:bg-slate-100"
                      />
                    ) : (
                      <p className="text-sm font-semibold text-[#4c8500]">{calendarDateLabel(fixtureDate)}</p>
                    )}
                    <p className="text-sm text-slate-500">{dateMatches.length} partidos programados</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {canManage && (
                      <>
                        {!isSaved && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => openManualMatch(dateNumber)}
                            className={[
                              'inline-flex items-center gap-2 rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500]',
                              'hover:bg-[#e9fbd0] disabled:cursor-not-allowed disabled:opacity-50',
                            ].join(' ')}
                          >
                            <Plus size={16} /> Agregar match
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setFixtureSaved(dateNumber, !isSaved)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:border-[#70b719] disabled:opacity-50"
                        >
                          {isSaved ? 'Editar fixture' : 'Guardar fixture'}
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => printFixture(dateNumber)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold hover:border-[#70b719]"
                    >
                      <FileDown size={16} /> Generar PDF
                    </button>
                    {canManage && !isSaved && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => deleteFixture(dateNumber)}
                        className={[
                          'inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600',
                          'hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50',
                        ].join(' ')}
                      >
                        <Trash2 size={16} /> Eliminar fixture
                      </button>
                    )}
                  </div>
                </div>
                {isSaved && <p className="mt-3 rounded-lg bg-[#e9fbd0] px-3 py-2 text-sm font-semibold text-[#365e00]">Fixture guardado. Presiona Editar fixture para habilitar los cambios.</p>}
                <div className="mt-4 divide-y divide-slate-100">
                  {dateMatches.length ? (
                    dateMatches.map((match) => (
                      <div key={match.id ?? `${match.local}-${match.visitor}`} className="grid gap-2 py-3 sm:grid-cols-[120px_1fr_auto_auto] sm:items-center">
                        <span className="text-sm font-semibold text-slate-500">{match.division}</span>
                        <span className="font-semibold">
                          {match.local} <span className="px-2 text-slate-400">vs.</span> {match.visitor}
                        </span>
                        {canManage && !isSaved ? (
                          <input
                            type="time"
                            value={match.time ?? ''}
                            disabled={isSaved}
                            onChange={(event) => {
                              const nextTime = event.target.value || undefined
                              setFixtureMatches((current) => current.map((item) => (item.id === match.id ? { ...item, time: nextTime } : item)))
                            }}
                            onBlur={(event) => updateMatchTime(match, event.target.value)}
                            className="rounded-lg border border-slate-300 px-2 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-100"
                          />
                        ) : (
                          <span className="text-sm text-slate-500">{timeLabel(match.time)}</span>
                        )}
                        {canManage && !isSaved && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => deleteMatch(match)}
                            className={[
                              'inline-flex items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-sm font-bold text-red-600',
                              'hover:border-red-400 disabled:cursor-not-allowed disabled:opacity-50',
                            ].join(' ')}
                          >
                            <Trash2 size={15} /> Eliminar
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-sm text-slate-500">No hay partidos programados en esta fecha.</p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
