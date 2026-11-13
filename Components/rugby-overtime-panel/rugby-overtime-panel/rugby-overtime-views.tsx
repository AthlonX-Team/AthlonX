'use client'

import type { RugbyOvertimeVm } from './use-rugby-overtime'

const panel = 'mt-4 rounded-lg border border-[#31556b] bg-[#07131e] p-4'
const input = 'mt-1 w-full rounded-lg border border-[#31556b] bg-[#0b1d2c] px-3 py-2 text-sm text-white outline-none focus:border-[#b4ff45]'
const button = 'cursor-pointer rounded-lg bg-[#b4ff45] px-4 py-2 text-sm font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-40'
const secondary = 'cursor-pointer rounded-lg border border-[#31556b] px-4 py-2 text-sm font-bold text-slate-200 disabled:cursor-not-allowed disabled:opacity-40'

// Prórroga en curso: gol de muerte subida, o tiempo cumplido sin gol.
export function OvertimeRunning({ vm }: { vm: RugbyOvertimeVm }) {
  return (
    <div className={panel}>
      <h3 className="font-bold text-[#b4ff45]">Prórroga</h3>
      <p className="mt-1 text-xs text-slate-400">Muerte subida: el primer gol gana.</p>

      {!vm.isTied ? (
        <div className="mt-3 rounded-lg border border-orange-500 bg-orange-500/10 p-3">
          <p className="text-sm font-bold text-orange-200">¡Gol en prórroga!</p>
          <p className="mt-1 text-sm text-slate-300">{vm.winnerName} gana por muerte subida.</p>
        </div>
      ) : vm.timeUp ? (
        <div className="mt-3 rounded-lg border border-[#31556b] bg-[#0b1d2c] p-3">
          <p className="text-sm font-bold text-slate-200">Se terminó el tiempo sin gol.</p>
          <p className="mt-1 text-sm text-slate-400">Sigue empatado: continúa la prórroga hasta que haya desempate.</p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={vm.handleFinishOvertime}
          disabled={vm.pending || vm.isLoading || vm.isTied || !vm.winnerId}
          className={button}
        >
          Finalizar prórroga
        </button>
        {vm.timeUp && (
          <button
            onClick={vm.handleStartOvertime}
            disabled={vm.pending || vm.isLoading}
            className={secondary}
          >
            Continuar prórroga ({vm.overtimeMinutes} min)
          </button>
        )}
      </div>
      {vm.isTied && <p className="mt-2 text-xs text-slate-400">Para finalizar hace falta un gol.</p>}
      {vm.message && <p className="mt-2 text-sm text-red-200">{vm.message}</p>}
    </div>
  )
}

// Empate en semifinal o final: aviso y botón para configurar la prórroga.
export function OvertimeCheck({ vm }: { vm: RugbyOvertimeVm }) {
  return (
    <div className={panel}>
      <h3 className="font-bold text-[#b4ff45]">Empate en semifinal/final</h3>
      <p className="mt-2 text-sm text-slate-300">
        {vm.localTeam?.name} {vm.match.local_score} - {vm.match.visitor_score} {vm.visitorTeam?.name}
      </p>
      <p className="mt-3 text-sm text-slate-400">
        Se requiere prórroga con regla de muerte subida: el primer equipo que anote gana automáticamente.
      </p>
      <button
        onClick={() => vm.setStep('input')}
        disabled={vm.pending || vm.isLoading}
        className={`${button} mt-4`}
      >
        Configurar prórroga
      </button>
      {vm.message && <p className="mt-2 text-sm text-red-200">{vm.message}</p>}
    </div>
  )
}

// Configurar la duración de la prórroga antes de iniciarla.
export function OvertimeInput({ vm }: { vm: RugbyOvertimeVm }) {
  return (
    <div className={panel}>
      <h3 className="font-bold text-[#b4ff45]">Configurar prórroga</h3>
      <label className="mt-3 block text-sm font-semibold text-slate-300">
        Duración de la prórroga (minutos)
        <input
          type="number"
          min="1"
          max="60"
          value={vm.overtimeMinutes}
          onChange={(e) => vm.setOvertimeMinutes(Number(e.target.value))}
          className={input}
        />
      </label>
      <p className="mt-2 text-xs text-slate-400">
        Durante la prórroga, el primer equipo que anote gana automáticamente (muerte subida).
      </p>
      <div className="mt-4 flex gap-2">
        <button
          onClick={vm.handleStartOvertime}
          disabled={vm.pending || vm.isLoading || vm.overtimeMinutes < 1 || vm.overtimeMinutes > 60}
          className={button}
        >
          Iniciar prórroga
        </button>
        <button
          onClick={() => {
            vm.setStep('check')
            vm.setMessage('')
          }}
          disabled={vm.pending || vm.isLoading}
          className={secondary}
        >
          Cancelar
        </button>
      </div>
      {vm.message && <p className="mt-2 text-sm text-red-200">{vm.message}</p>}
    </div>
  )
}

// Prórroga terminada: ganador y marcador final.
export function OvertimeFinished({ vm }: { vm: RugbyOvertimeVm }) {
  const { localWins, localTeam, visitorTeam, match } = vm
  const winner = localWins ? localTeam : visitorTeam

  return (
    <div className={panel}>
      <h3 className="font-bold text-[#b4ff45]">Prórroga finalizada</h3>
      <p className="mt-2 text-sm text-slate-300">
        Ganador: <span className="font-bold">{winner?.name}</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded border border-[#31556b] bg-[#0b1d2c] p-3 text-center">
          <p className="text-sm text-slate-300">{localTeam?.name}</p>
          <p className={`mt-2 text-3xl font-bold ${localWins ? 'text-[#b4ff45]' : 'text-slate-400'}`}>
            {match.local_score}
          </p>
        </div>
        <div className="rounded border border-[#31556b] bg-[#0b1d2c] p-3 text-center">
          <p className="text-sm text-slate-300">{visitorTeam?.name}</p>
          <p className={`mt-2 text-3xl font-bold ${!localWins ? 'text-[#b4ff45]' : 'text-slate-400'}`}>
            {match.visitor_score}
          </p>
        </div>
      </div>
      {vm.message && <p className="mt-2 text-sm text-red-200">{vm.message}</p>}
    </div>
  )
}
