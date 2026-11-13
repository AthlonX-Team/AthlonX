import { FileDown, FileText, X } from 'lucide-react'
import { Button, cx, IconButton } from '../../../../../mi-equipo/ui'
import { Switch } from '../../../../../mi-perfil/ui'
import { DesignThumb } from '../../../design-thumb'
import { OptionRow } from '../../../option-row'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

// Panel para generar el PDF o la imagen de la tabla: divisiones, diseño y qué incluir.
export function StandingsPdfPanel({ vm }: { vm: StandingssectionVm }) {
  const { teams, setPanel, selectedName, divisions, pdfScope, setPdfScope, pdfDesign, setPdfDesign, pdfOptions, setPdfOptions, generating, designs, includeOptions, outputLabel, generate } = vm
  return (
    <section aria-labelledby="pdf-panel-title" className="ax-drop-in rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="pdf-panel-title" className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
            Generar PDF de la tabla
          </h2>
          <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
            El documento lleva el logo de AthlonX y el escudo de tu liga. Elige qué divisiones, el diseño y qué incluir.
          </p>
        </div>
        <IconButton icon={X} label="Cerrar" size={36} onClick={() => setPanel(null)} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)_240px] lg:gap-6">
        <div role="radiogroup" aria-label="Divisiones">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Divisiones</p>
          <div className="space-y-2">
            <OptionRow selected={pdfScope === 'current'} onSelect={() => setPdfScope('current')} label={`Solo ${selectedName}`} detail="La que estás viendo" />
            {divisions.length > 1 && (
              <OptionRow
                selected={pdfScope === 'all'}
                onSelect={() => setPdfScope('all')}
                label="Todas las divisiones"
                detail={`${divisions.length} divisiones · ${teams.length} equipos`}
              />
            )}
          </div>
        </div>
        <div role="radiogroup" aria-label="Diseño">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Diseño</p>
          <div className="hidden gap-2.5 sm:grid sm:grid-cols-3">
            {designs.map(([value, label, detail]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={pdfDesign === value}
                onClick={() => setPdfDesign(value)}
                className={cx(
                  'flex cursor-pointer flex-col gap-2.5 rounded-[14px] border p-3 text-left transition-[background-color,border-color] duration-150',
                  pdfDesign === value ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)] bg-[var(--ax-surface-raised)] hover:border-[var(--ax-line-strong)]'
                )}
              >
                <span className="flex items-center justify-center rounded-[10px] bg-[var(--ax-surface-sunken)] py-2.5">
                  <DesignThumb design={value} />
                </span>
                <span className="text-[13px] font-semibold text-[var(--ax-text)]">{label}</span>
                <span className="-mt-1.5 text-xs text-[var(--ax-muted)]">{detail}</span>
              </button>
            ))}
          </div>
          <div className="space-y-2 sm:hidden">
            {designs.map(([value, label, detail]) => (
              <OptionRow
                key={value}
                selected={pdfDesign === value}
                onSelect={() => setPdfDesign(value)}
                label={label}
                detail={detail}
                preview={
                  <span className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--ax-surface-sunken)]">
                    <span className="block origin-center scale-[.7]">
                      <DesignThumb design={value} />
                    </span>
                  </span>
                }
              />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Incluir</p>
          {includeOptions.map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-3 py-2">
              <span className="text-[13px] font-medium text-[var(--ax-text-secondary)]">{label}</span>
              <Switch label={label} checked={pdfOptions[key]} onChange={(value) => setPdfOptions((currentOptions) => ({ ...currentOptions, [key]: value }))} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-3 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:items-center">
        <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-[var(--ax-muted)]">
          <FileText size={16} aria-hidden="true" className="shrink-0" />
          {outputLabel}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>
            Cancelar
          </Button>
          <Button size="sm" variant="primary" icon={FileDown} disabled={generating} onClick={() => void generate()}>
            {generating ? 'Generando…' : pdfDesign === 'compartir' ? 'Descargar imagen' : 'Descargar PDF'}
          </Button>
        </div>
      </div>
    </section>
  )
}
