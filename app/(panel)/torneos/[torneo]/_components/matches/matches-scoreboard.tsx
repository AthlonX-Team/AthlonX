import { Plus, Minus } from 'lucide-react'
import { StyledSelect } from '../../../../../../Components/styled-select'
import { TeamLogo } from '../team-logo'
import type { MatchesVm } from '../../_hooks/matches-vm'

export function MatchesScoreboard({ vm }: { vm: MatchesVm }) {
  const { actionButton, away, busy, canManage, changePeriod, clock, home, isFinished, isPaused, pauseMatch, period, running, scores, setConfirmation, setSeconds } = vm
  return (
    <>
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-center">
        <div>
          <TeamLogo name={home} />
          <p className="mt-2 font-heading text-lg font-bold">{home}</p>
          <p className="font-display text-5xl text-[#B4FF45]">{scores.home}</p>
          <div className="mt-3 grid grid-cols-3 gap-1">
            {actionButton('home', 'try', 'Try')}
            {actionButton('home', 'conversion', 'Conversión')}
          </div>
        </div>
        <div>
          <StyledSelect
            label="Período"
            value={period}
            disabled={!canManage || isFinished || busy}
            onChange={(value) => void changePeriod(value as 'first_half' | 'second_half')}
            options={[
              { value: 'first_half', label: 'Primer tiempo' },
              { value: 'second_half', label: 'Segundo tiempo' },
            ]}
          />
          <p className="font-display text-5xl">{clock}</p>
          {canManage && running && (
            <div className="mt-3 flex flex-wrap justify-center gap-1">
              <button type="button" onClick={() => setSeconds((value) => Math.max(0, value - 10))} className="rounded border border-white/20 px-2 py-1 text-xs">
                <Minus size={12} className="inline" /> 10s
              </button>
              <button type="button" onClick={() => setSeconds((value) => value + 10)} className="rounded border border-white/20 px-2 py-1 text-xs">
                <Plus size={12} className="inline" /> 10s
              </button>
              <button type="button" disabled={busy} onClick={() => void pauseMatch()} className="rounded border border-yellow-300 px-2 py-1 text-xs text-yellow-200 disabled:opacity-40">
                Pausar
              </button>
            </div>
          )}
          {canManage && !running && !isFinished && (
            <button type="button" onClick={() => setConfirmation('start')} className="mt-3 rounded-lg border border-[#B4FF45] px-4 py-2 text-sm font-bold text-[#B4FF45]">
              {isPaused ? 'Reanudar partido' : 'Iniciar partido'}
            </button>
          )}
          {canManage && (running || isPaused) && (
            <button type="button" onClick={() => setConfirmation('finish')} className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm font-bold text-red-300">
              Finalizar partido
            </button>
          )}
        </div>
        <div>
          <TeamLogo name={away} />
          <p className="mt-2 font-heading text-lg font-bold">{away}</p>
          <p className="font-display text-5xl text-[#B4FF45]">{scores.away}</p>
          <div className="mt-3 grid grid-cols-3 gap-1">
            {actionButton('away', 'try', 'Try')}
            {actionButton('away', 'conversion', 'Conversión')}
          </div>
        </div>
      </div>
    </>
  )
}
