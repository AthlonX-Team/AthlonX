'use client'

import { useCourtCountSettings } from '../_hooks/use-court-count-settings'

export function CourtCountSettings({ tournamentId, footballEight = false }: { tournamentId: string; footballEight?: boolean }) {
  const {
    count,
    setCount,
    savedCount,
    setSavedCount,
    maxTeams,
    setMaxTeams,
    savedMaxTeams,
    setSavedMaxTeams,
    halfDuration,
    setHalfDuration,
    savedHalfDuration,
    setSavedHalfDuration,
    halftimeDuration,
    setHalftimeDuration,
    savedHalftimeDuration,
    setSavedHalftimeDuration,
    editing,
    setEditing,
    confirming,
    setConfirming,
    saving,
    setSaving,
    message,
    setMessage,
    saveSettings,
  } = useCourtCountSettings(tournamentId, footballEight)

  const hasChanges = count !== savedCount || maxTeams !== savedMaxTeams || halfDuration !== savedHalfDuration || halftimeDuration !== savedHalftimeDuration

  return (
    <div className="mt-5 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Configuración de fútbol</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-semibold">
          Máximo de equipos
          {editing ? (
            <input
              readOnly={footballEight}
              type="number"
              min="2"
              value={maxTeams}
              onChange={(event) => setMaxTeams(event.target.value)}
              className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3"
            />
          ) : (
            <span className="mt-2 block rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3">{savedMaxTeams}</span>
          )}
        </label>
        <label className="block text-sm font-semibold">
          Minutos por tiempo
          {editing ? (
            <input
              type="number"
              min="1"
              max="120"
              value={halfDuration}
              onChange={(event) => setHalfDuration(event.target.value)}
              className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3"
            />
          ) : (
            <span className="mt-2 block rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3">{savedHalfDuration}</span>
          )}
        </label>
        <label className="block text-sm font-semibold">
          Descanso
          {editing ? (
            <input
              type="number"
              min="0"
              max="60"
              value={halftimeDuration}
              onChange={(event) => setHalftimeDuration(event.target.value)}
              className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3"
            />
          ) : (
            <span className="mt-2 block rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3">{savedHalftimeDuration} minutos</span>
          )}
        </label>
        <label className="block text-sm font-semibold">
          Número de canchas
          {editing ? (
            <select value={count} onChange={(event) => setCount(event.target.value)} className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3">
              {[1, 2].map((value) => (
                <option key={value} value={value}>
                  {value} {value === 1 ? 'cancha' : 'canchas'}
                </option>
              ))}
            </select>
          ) : (
            <span className="mt-2 block rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3">
              {savedCount} {savedCount === '1' ? 'cancha' : 'canchas'}
            </span>
          )}
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {!editing ? (
          <button
            type="button"
            onClick={() => {
              setEditing(true)
              setMessage('')
            }}
            className="rounded-[5px] border border-[#b4ff45] px-4 py-3 font-bold text-[#dfffba]"
          >
            Editar
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setCount(savedCount)
                setMaxTeams(savedMaxTeams)
                setHalfDuration(savedHalfDuration)
                setHalftimeDuration(savedHalftimeDuration)
              }}
              className="rounded-[5px] border border-[#31556b] px-4 py-3 font-bold text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={saving || !hasChanges}
              className="rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Guardar cambios
            </button>
          </>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-400">El fixture usa dos tiempos, el descanso y un intervalo fijo de 10 minutos entre bloques.</p>
      {message && <p className="mt-3 text-sm text-[#dfffba]">{message}</p>}
      {confirming && (
        <div className="mt-4 rounded-[5px] border border-[#b4ff45]/40 bg-[#07131e] p-4">
          <p className="text-sm font-bold text-white">¿Confirmar la configuración del torneo?</p>
          <p className="mt-2 text-xs text-slate-400">Se aplicará al próximo fixture generado.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => setConfirming(false)} className="rounded-[5px] border border-[#31556b] px-3 py-2 text-sm">
              Cancelar
            </button>
            <button type="button" onClick={() => void saveSettings()} className="rounded-[5px] bg-[#b4ff45] px-3 py-2 text-sm font-bold text-[#07131e]">
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
