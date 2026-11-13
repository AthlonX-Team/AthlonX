
import { initials } from '../utils';
import type { PlayersVm } from '../../_hooks/players-vm';

export function PlayersRosterBody({ vm }: { vm: PlayersVm }) {
  const { busy, canManage, editingPlayerIds, isSubstitute, loading, removePlayer, roster, savePlayer, setEditingPlayerIds, setRoster } = vm
  return (
    <>
        {loading ? (
          <p className="mt-5 text-slate-500">Cargando plantilla...</p>
        ) : (
          <div className="mt-4 space-y-3">
            {roster.map((player) => (
              (() => {
                const isEditing = editingPlayerIds.has(player.id);

                return (
                  <div
                    key={player.id}
                    className="grid gap-3 rounded-lg border border-slate-200 bg-white p-3 md:grid-cols-[minmax(0,1fr)_120px_150px_auto_auto] md:items-center"
                  >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e9fbd0] font-bold text-[#4c8500]">
                    {initials(player.name)}
                  </span>
                  <div>
                    <p className="font-bold">{player.name}</p>
                    <p className="text-xs uppercase text-slate-500">
                      {player.isSubstitute ? "Suplente" : "En cancha"}
                    </p>
                  </div>
                </div>
                <label className="text-sm font-semibold">
                  Número
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={player.number}
                    disabled={!canManage || !isEditing}
                    onChange={(event) => {
                      const number = Number(event.target.value);
                      setRoster((current) =>
                        current.map((item) =>
                          item.id === player.id ? { ...item, number } : item,
                        ),
                      );
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 disabled:bg-slate-100"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    checked={player.isSubstitute}
                    disabled={!canManage || !isEditing}
                    onChange={(event) => {
                      const substitute = event.target.checked;
                      setRoster((current) =>
                        current.map((item) =>
                          item.id === player.id
                            ? { ...item, isSubstitute: substitute }
                            : item,
                        ),
                      );
                    }}
                  />
                  Suplente
                </label>
                {canManage && isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void savePlayer(player)}
                    className="rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500] disabled:opacity-40"
                  >
                    Guardar
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-400"
                  >
                    Guardado
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setEditingPlayerIds((current) => {
                        const next = new Set(current);
                        next.add(player.id);
                        return next;
                      })
                    }
                    className="rounded-lg border border-[#70b719] px-3 py-2 text-sm font-bold text-[#4c8500] disabled:opacity-40"
                  >
                    Editar
                  </button>
                )}
                {canManage && isEditing && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void removePlayer(player)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600 disabled:opacity-40"
                  >
                    Eliminar
                  </button>
                )}
                {canManage && !isEditing && (
                  <button
                    type="button"
                    disabled
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold text-slate-400"
                  >
                    Eliminar
                  </button>
                )}
                  </div>
                );
              })()
            ))}
            {!roster.length && (
              <p className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-slate-500">
                No hay jugadores registrados para este equipo en esta fecha.
              </p>
            )}
          </div>
        )}
    </>
  )
}
