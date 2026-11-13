import { ArrowRightLeft } from 'lucide-react'
import { StyledSelect } from '../../../../../../Components/styled-select'
import { IndicatorType, MatchPlayer } from '../../_components/types'
import type { useMatchesState } from '../../_hooks/use-matches-state'
import type { createMatchClockDerived } from './clock-derived'
import type { createMatchRefresh } from './refresh'
import type { createMatchFlowActions } from './flow-actions'
import type { createMatchScoreActions } from './score-actions'
import type { createMatchRenderHelpers } from './render-helpers'

export function createMatchRenderPlayer(
  ctx: ReturnType<typeof useMatchesState> &
    ReturnType<typeof createMatchClockDerived> &
    ReturnType<typeof createMatchRefresh> &
    ReturnType<typeof createMatchFlowActions> &
    ReturnType<typeof createMatchScoreActions> &
    ReturnType<typeof createMatchRenderHelpers>
) {
  const {
    busy,
    changeInId,
    changedInIds,
    changedOutIds,
    indicatorLabel,
    indicatorReason,
    indicatorType,
    performSubstitution,
    playerIndicators,
    renderIndicatorIcon,
    rosterPlayers,
    saveIndicator,
    selectedPlayerId,
    setChangeInId,
    setIndicatorReason,
    setIndicatorType,
    setSelectedPlayerId,
    matches,
    canManage,
  } = ctx

  const renderPlayer = (player: MatchPlayer, isSubstitute: boolean) => {
    const indicators = playerIndicators(player.id)
    const isSelected = selectedPlayerId === player.id
    const hasChange = changedOutIds.has(player.id)
    return (
      <div key={player.id}>
        <button
          type="button"
          disabled={!canManage}
          onClick={() => {
            setSelectedPlayerId(isSelected ? null : player.id)
            setIndicatorType(null)
            setIndicatorReason('')
            setChangeInId('')
          }}
          className="flex w-full items-center gap-2 rounded-lg bg-[#0b1b29] px-3 py-2 text-left text-sm hover:bg-[#173247] disabled:cursor-default"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e9fbd0] text-xs font-bold text-[#4c8500]">{player.number ?? '-'}</span>
          <span className="min-w-0 flex-1 truncate">{player.name}</span>
          {isSubstitute && hasChange && <ArrowRightLeft size={15} className="text-white" aria-label="Cambio realizado" />}
          <span className="flex items-center gap-1">
            {indicators.map((indicator) => (
              <span key={indicator.id} aria-label={indicatorLabel(indicator.eventType)}>
                {renderIndicatorIcon(indicator.eventType)}
              </span>
            ))}
          </span>
        </button>
        {isSelected && canManage && (
          <div className="rounded-b-lg border border-t-0 border-white/10 bg-[#10283a] p-3">
            <p className="text-[11px] font-bold uppercase tracking-[.2em] text-slate-400">Acciones para {player.name}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(['yellow_card', 'red_card', 'injured', 'concussion'] as IndicatorType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setIndicatorType(type)}
                  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-xs hover:bg-[#173247]"
                >
                  {renderIndicatorIcon(type)}
                  {indicatorLabel(type)}
                </button>
              ))}
              {!isSubstitute && (
                <button type="button" onClick={() => setIndicatorType('change')} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-xs hover:bg-[#173247]">
                  {renderIndicatorIcon('change')}
                  Solicitud de cambio
                </button>
              )}
            </div>

            {indicators.length > 0 && (
              <div className="mt-3 rounded-lg border border-white/10 bg-[#0b1b29] p-3">
                <p className="text-xs font-bold uppercase tracking-[.15em] text-slate-400">Motivos registrados</p>
                <div className="mt-2 space-y-2">
                  {indicators.map((indicator) => (
                    <p key={indicator.id} className="text-sm text-slate-200">
                      <span className="inline-flex items-center gap-2 font-semibold">{renderIndicatorIcon(indicator.eventType)}:</span> {indicator.reason?.trim() || 'Sin motivo registrado.'}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {indicatorType && indicatorType !== 'change' && (
              <div className="mt-3 rounded-lg border border-white/10 bg-[#0b1b29] p-3">
                <p className="text-sm font-semibold">Confirma {indicatorLabel(indicatorType).toLowerCase()}</p>
                <textarea
                  value={indicatorReason}
                  onChange={(event) => setIndicatorReason(event.target.value)}
                  placeholder="Indica el motivo"
                  rows={3}
                  className="mt-2 w-full resize-none rounded-lg border border-white/10 bg-[#142332] px-3 py-2 text-sm text-white placeholder:text-slate-500"
                />
                <button
                  type="button"
                  disabled={busy || !indicatorReason.trim()}
                  onClick={saveIndicator}
                  className="mt-2 rounded-lg bg-[#B4FF45] px-3 py-2 text-xs font-bold text-[#081522] disabled:opacity-40"
                >
                  Confirmar indicador
                </button>
              </div>
            )}

            {indicatorType === 'change' && (
              <div className="mt-3 space-y-2 rounded-lg border border-white/10 bg-[#0b1b29] p-3">
                <p className="text-sm font-semibold">Selecciona el cambio</p>
                <StyledSelect label="Jugador que sale" value={player.id} onChange={() => undefined} disabled options={[{ value: player.id, label: `${player.name} sale` }]} />
                <StyledSelect
                  label="Suplente que entra"
                  value={changeInId}
                  onChange={setChangeInId}
                  options={[
                    { value: '', label: 'Seleccionar suplente que entra' },
                    ...rosterPlayers.filter((item) => item.teamId === player.teamId && item.isSubstitute && !changedInIds.has(item.id)).map((item) => ({ value: item.id, label: item.name })),
                  ]}
                />
                <button
                  type="button"
                  disabled={busy || !changeInId}
                  onClick={performSubstitution}
                  className="flex items-center gap-2 rounded-lg bg-[#B4FF45] px-3 py-2 text-xs font-bold text-[#081522] disabled:opacity-40"
                >
                  <ArrowRightLeft size={14} /> Realizar cambio
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return {
    renderPlayer,
  }
}
