import { Check, CircleAlert, FileDown, SlidersHorizontal } from 'lucide-react'
import { Button, cx, Notice } from '../../../../../mi-equipo/ui'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'
import { StandingsAdjustPanel } from './standings-adjust-panel'
import { StandingsPdfPanel } from './standings-pdf-panel'

export function StandingssectionSection1({ vm }: { vm: StandingssectionVm }) {
  const { teams, selectedDivisionId, setSelectedDivisionId, isOwner, panel, setPanel, message, divisions, openPanel } = vm
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:pb-0" role="tablist" aria-label="Divisiones">
          {divisions.map(([id, name]) => {
            const active = id === selectedDivisionId
            const count = teams.filter((team) => team.division_id === id).length
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedDivisionId(id)
                  if (panel === 'adjust') setPanel(null)
                }}
                className={cx(
                  'inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] pl-3.5 pr-2 text-[13px] font-semibold whitespace-nowrap',
                  'transition-[background-color,border-color,color] duration-150',
                  active
                    ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                    : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-text)]'
                )}
              >
                {name}
                <span
                  className={cx(
                    'rounded-md px-[7px] py-0.5 text-[11px] font-bold tabular-nums',
                    active ? 'bg-[var(--ax-on-accent)] text-[var(--ax-accent)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-muted)]'
                  )}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex">
          <Button size="sm" icon={FileDown} aria-expanded={panel === 'pdf'} onClick={() => openPanel('pdf')} className={cx(panel === 'pdf' && 'border-[var(--ax-accent-text)]')}>
            Generar PDF
          </Button>
          {isOwner && (
            <Button
              size="sm"
              icon={SlidersHorizontal}
              aria-expanded={panel === 'adjust'}
              onClick={() => openPanel('adjust')}
              className={cx(panel === 'adjust' && 'border-[var(--ax-accent-text)]')}
            >
              Ajustar puntos
            </Button>
          )}
        </div>
      </div>
      {message && (
        <Notice tone={message.tone} icon={message.tone === 'success' ? Check : CircleAlert}>
          {message.text}
        </Notice>
      )}
      {panel === 'pdf' && <StandingsPdfPanel vm={vm} />}
      {panel === 'adjust' && <StandingsAdjustPanel vm={vm} />}
    </>
  )
}
