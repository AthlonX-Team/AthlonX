
import { UserPlus } from 'lucide-react';
import { StyledSelect } from '../../../../../../Components/styled-select';
import type { PlayersVm } from '../../_hooks/players-vm';

export function PlayersAddForm({ vm }: { vm: PlayersVm }) {
  const { addPlayer, busy, canManage, existingPlayerId, isSubstitute, playerName, setExistingPlayerId, setIsSubstitute, setPlayerName, setShirtNumber, shirtNumber, teamPlayers } = vm
  return (
    <>
      {canManage && (
        <form
          onSubmit={addPlayer}
          className="mt-6 rounded-xl border border-slate-200 p-4"
        >
          <h3 className="font-heading text-2xl font-black uppercase">
            Agregar jugador
          </h3>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr_140px_auto] lg:items-end">
            <StyledSelect label="Jugador existente" value={existingPlayerId} onChange={setExistingPlayerId} options={[{ value: '', label: 'Crear jugador nuevo' }, ...teamPlayers.map((player) => ({ value: player.id, label: player.name }))]} />
            <label className="font-semibold">
              Nombre nuevo
              <input
                value={playerName}
                disabled={Boolean(existingPlayerId)}
                onChange={(event) => setPlayerName(event.target.value)}
                placeholder="Nombre completo"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 font-normal disabled:bg-slate-100"
              />
            </label>
            <label className="font-semibold">
              Número
              <input
                type="number"
                min="0"
                max="99"
                value={shirtNumber}
                onChange={(event) => setShirtNumber(event.target.value)}
                placeholder="10"
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-3 font-normal"
              />
            </label>
            <label className="flex items-center gap-2 pb-3 font-semibold">
              <input
                type="checkbox"
                checked={isSubstitute}
                onChange={(event) => setIsSubstitute(event.target.checked)}
              />
              Suplente
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold text-[#081522] disabled:opacity-40"
          >
            <UserPlus size={18} />
            Agregar a esta fecha
          </button>
        </form>
      )}
    </>
  )
}
