'use client'

import { useState } from 'react'

export function PlayerNumberRequestModal({ request, onCancel, onSubmit }: { request: { playerName: string; currentNumber: number | null }; onCancel: () => void; onSubmit: (number: number) => void }) {
  const [number, setNumber] = useState(String(request.currentNumber ?? ''))
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02070c]/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit(Number(number))
        }}
        className="w-full max-w-md rounded-[5px] border border-[#31556b] bg-[#0b1d2c] p-6 text-white shadow-2xl"
      >
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Solicitud de plantilla</p>
        <h2 className="mt-2 font-display text-2xl uppercase">Cambiar número</h2>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          La solicitud de <strong className="text-white">{request.playerName}</strong> será enviada al equipo para su aprobación.
        </p>
        <label className="mt-6 block text-sm font-semibold">
          Nuevo número
          <input
            required
            min="0"
            max="99"
            type="number"
            value={number}
            onChange={(event) => setNumber(event.target.value)}
            className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-4 py-3 outline-none focus:border-[#b4ff45]"
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-300">
            Cancelar
          </button>
          <button type="submit" className="rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]">
            Enviar solicitud
          </button>
        </div>
      </form>
    </div>
  )
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">{label}</p>
      <p className="mt-2 font-semibold text-white">{value}</p>
    </div>
  )
}
export function TournamentShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-10">
      <div className="ax-v2 mx-auto max-w-6xl">{children}</div>
    </main>
  )
}
