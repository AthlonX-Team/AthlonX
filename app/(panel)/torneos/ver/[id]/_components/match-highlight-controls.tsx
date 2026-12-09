'use client'

import { Check, CircleAlert, Clock3, Pencil, Play, X } from 'lucide-react'
import { EarlyFinishNotice } from '../../../../../../Components/match-clock-ui'
import { Button, cx, Notice } from '../../../../../../Components/mi-equipo/ui'
import type { MatchHighlightVm } from '../_hooks/match-highlight-vm'
import type { Match } from '../_lib/types'
import { formatSeconds } from './match-row'
import { MatchShootoutControls } from './match-shootout-controls'

// Controles del partido: expulsiones, acciones de tiempo, corrección de marcador, penales y avisos.
export function MatchControls({ vm, match, canManage }: { vm: MatchHighlightVm; match: Match; canManage: boolean }) {
  const {
    activeSinBins,
    playerLabel,
    live,
    inShootout,
    saving,
    isBasketball,
    isFootballKnockout,
    localScore,
    visitorScore,
    changeStatus,
    transitionPeriod,
    basketballAction,
    periodActionText,
    correctionMode,
    setCorrectionMode,
    setCorrectionEvent,
    confirmEarlyFinish,
    setConfirmEarlyFinish,
    actionError,
    setActionError,
  } = vm
  const scoreGap = Math.abs(localScore - visitorScore)
  return (
    <>
      {activeSinBins.length > 0 && (
        <ul aria-label="Expulsiones temporales" className="mt-5 flex flex-wrap justify-center gap-2">
          {activeSinBins.map((bin) => (
            <li
              key={bin.id || `${bin.player_id}-${bin.match_second}`}
              className={cx(
                'inline-flex items-center gap-2 rounded-full border border-[var(--ax-card-yellow-line)] bg-[var(--ax-card-yellow-soft)]',
                'py-1 pl-2 pr-3 text-xs font-semibold text-[var(--ax-text)]'
              )}
            >
              <span aria-hidden="true" className="h-3.5 w-2.5 rounded-[2px] bg-[var(--ax-card-yellow)]" />
              {playerLabel(bin.player_id) || 'Jugador'} · vuelve en <span className="tabular-nums">{formatSeconds(bin.remaining)}</span>
            </li>
          ))}
        </ul>
      )}
      {canManage && (match.status === 'scheduled' || (live && !inShootout)) && (
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {match.status === 'scheduled' && (
            <Button variant="primary" icon={Play} disabled={saving} onClick={() => void changeStatus('live')}>
              Iniciar primer tiempo
            </Button>
          )}
          {live && !inShootout && match.match_phase !== 'overtime' && (
            <Button variant={match.is_paused ? 'primary' : 'secondary'} icon={Clock3} disabled={saving} onClick={() => void transitionPeriod()}>
              {periodActionText}
            </Button>
          )}
          {isBasketball && live && match.match_phase === 'regular' && (
            <Button variant="ghost" icon={Clock3} disabled={saving} onClick={() => void basketballAction('end_period')}>
              Finalizar tiempo
            </Button>
          )}
          {isBasketball && live && match.match_phase === 'extra_time' && !match.is_paused && (
            <Button variant="ghost" icon={Clock3} disabled={saving} onClick={() => void basketballAction('end_block')}>
              Finalizar tiempo
            </Button>
          )}
          {isBasketball && live && match.match_phase === 'extra_time' && scoreGap >= 2 && (
            <Button variant="primary" icon={Check} disabled={saving} onClick={() => void basketballAction('finish')}>
              Finalizar partido
            </Button>
          )}
          {live && (
            <Button
              variant="ghost"
              icon={Pencil}
              onClick={() => {
                setCorrectionEvent(null)
                setCorrectionMode((current) => !current)
              }}
            >
              {correctionMode ? 'Cerrar corrección' : 'Corregir marcador'}
            </Button>
          )}
        </div>
      )}
      {isBasketball && live && match.match_phase === 'extra_time' && scoreGap >= 2 && (
        <div className="mx-auto mt-4 max-w-lg">
          <Notice tone="warning" icon={CircleAlert}>
            Hay 2 puntos de diferencia. En prórroga (muerte súbita) se recomienda finalizar el partido.
          </Notice>
        </div>
      )}
      {confirmEarlyFinish && (
        <EarlyFinishNotice
          remaining={confirmEarlyFinish}
          onKeepPlaying={() => setConfirmEarlyFinish(null)}
          onFinishNow={() => {
            setConfirmEarlyFinish(null)
            void transitionPeriod(true)
          }}
        />
      )}
      {correctionMode && canManage && (
        <p className="mx-auto mt-4 max-w-lg rounded-[12px] bg-[var(--ax-surface-sunken)] px-3 py-2.5 text-center text-[13px] text-[var(--ax-text-secondary)]">
          Elige en la cronología la anotación que quieres anular. Queda registrada con su motivo.
        </p>
      )}
      <MatchShootoutControls vm={vm} match={match} canManage={canManage} />
      {actionError && (
        <div className="mx-auto mt-4 max-w-lg">
          <Notice
            tone="danger"
            icon={CircleAlert}
            action={
              <button type="button" onClick={() => setActionError('')} aria-label="Cerrar aviso" className="cursor-pointer">
                <X size={15} />
              </button>
            }
          >
            {actionError}
          </Notice>
        </div>
      )}
    </>
  )
}
