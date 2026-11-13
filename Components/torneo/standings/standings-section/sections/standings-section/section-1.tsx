import { Check, CircleAlert, FileDown, FileText, Minus, Plus, SlidersHorizontal, X } from 'lucide-react';
import { Button, cx, FieldLabel, IconButton, inputClass, Notice } from '../../../../../mi-equipo/ui';
import { Switch } from '../../../../../mi-perfil/ui';
import { DesignThumb } from '../../../design-thumb';
import { OptionRow } from '../../../option-row';
import { TeamCrest } from '../../../team-crest';
import type { StandingssectionVm } from '../../_hooks/standings-section-vm';

export function StandingssectionSection1({ vm }: { vm: StandingssectionVm }) {
  const { teams, selectedDivisionId, setSelectedDivisionId, isOwner, panel, setPanel, draftAdjustments, setDraftAdjustments, reason, setReason, password, setPassword, saving, message, setPdfScope, pdfDesign, setPdfDesign, pdfOptions, setPdfOptions, generating, divisions, pdfScope, selectedName, current, openPanel, saveAdjustments, generate, outputLabel, designs, includeOptions } = vm
  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:pb-0" role="tablist" aria-label="Divisiones">
              {divisions.map(([id, name]) => {
                const active = id === selectedDivisionId
                const count = teams.filter((team) => team.division_id === id).length
                return <button key={id} type="button" role="tab" aria-selected={active} onClick={() => { setSelectedDivisionId(id); if (panel === 'adjust') setPanel(null) }} className={cx(
                  'inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] pl-3.5 pr-2 text-[13px] font-semibold whitespace-nowrap transition-[background-color,border-color,color] duration-150',
                  active ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-text)]',
                )}>
                  {name}
                  <span className={cx('rounded-md px-[7px] py-0.5 text-[11px] font-bold tabular-nums', active ? 'bg-[var(--ax-on-accent)] text-[var(--ax-accent)]' : 'bg-[var(--ax-surface-raised)] text-[var(--ax-muted)]')}>{count}</span>
                </button>
              })}
            </div>
            <div className="grid grid-cols-2 gap-2 md:flex">
              <Button size="sm" icon={FileDown} aria-expanded={panel === 'pdf'} onClick={() => openPanel('pdf')} className={cx(panel === 'pdf' && 'border-[var(--ax-accent-text)]')}>Generar PDF</Button>
              {isOwner && <Button size="sm" icon={SlidersHorizontal} aria-expanded={panel === 'adjust'} onClick={() => openPanel('adjust')} className={cx(panel === 'adjust' && 'border-[var(--ax-accent-text)]')}>Ajustar puntos</Button>}
            </div>
          </div>
      {message && <Notice tone={message.tone} icon={message.tone === 'success' ? Check : CircleAlert}>{message.text}</Notice>}
      {panel === 'pdf' && <section aria-labelledby="pdf-panel-title" className="ax-drop-in rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 id="pdf-panel-title" className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Generar PDF de la tabla</h2>
                <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">El documento lleva el logo de AthlonX y el escudo de tu liga. Elige qué divisiones, el diseño y qué incluir.</p>
              </div>
              <IconButton icon={X} label="Cerrar" size={36} onClick={() => setPanel(null)} />
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)_240px] lg:gap-6">
              <div role="radiogroup" aria-label="Divisiones">
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Divisiones</p>
                <div className="space-y-2">
                  <OptionRow selected={pdfScope === 'current'} onSelect={() => setPdfScope('current')} label={`Solo ${selectedName}`} detail="La que estás viendo" />
                  {divisions.length > 1 && <OptionRow selected={pdfScope === 'all'} onSelect={() => setPdfScope('all')} label="Todas las divisiones" detail={`${divisions.length} divisiones · ${teams.length} equipos`} />}
                </div>
              </div>
              <div role="radiogroup" aria-label="Diseño">
                <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Diseño</p>
                <div className="hidden gap-2.5 sm:grid sm:grid-cols-3">
                  {designs.map(([value, label, detail]) => <button key={value} type="button" role="radio" aria-checked={pdfDesign === value} onClick={() => setPdfDesign(value)} className={cx(
                    'flex cursor-pointer flex-col gap-2.5 rounded-[14px] border p-3 text-left transition-[background-color,border-color] duration-150',
                    pdfDesign === value ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)] bg-[var(--ax-surface-raised)] hover:border-[var(--ax-line-strong)]',
                  )}>
                    <span className="flex items-center justify-center rounded-[10px] bg-[var(--ax-surface-sunken)] py-2.5"><DesignThumb design={value} /></span>
                    <span className="text-[13px] font-semibold text-[var(--ax-text)]">{label}</span>
                    <span className="-mt-1.5 text-xs text-[var(--ax-muted)]">{detail}</span>
                  </button>)}
                </div>
                <div className="space-y-2 sm:hidden">
                  {designs.map(([value, label, detail]) => <OptionRow key={value} selected={pdfDesign === value} onSelect={() => setPdfDesign(value)} label={label} detail={detail} preview={<span className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--ax-surface-sunken)]"><span className="block origin-center scale-[.7]"><DesignThumb design={value} /></span></span>} />)}
                </div>
              </div>
              <div>
                <p className="mb-1 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Incluir</p>
                {includeOptions.map(([key, label]) => <div key={key} className="flex items-center justify-between gap-3 py-2">
                  <span className="text-[13px] font-medium text-[var(--ax-text-secondary)]">{label}</span>
                  <Switch label={label} checked={pdfOptions[key]} onChange={(value) => setPdfOptions((currentOptions) => ({ ...currentOptions, [key]: value }))} />
                </div>)}
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-3 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:items-center">
              <p className="flex min-w-0 flex-1 items-center gap-2 text-[13px] text-[var(--ax-muted)]"><FileText size={16} aria-hidden="true" className="shrink-0" />{outputLabel}</p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>Cancelar</Button>
                <Button size="sm" variant="primary" icon={FileDown} disabled={generating} onClick={() => void generate()}>{generating ? 'Generando…' : pdfDesign === 'compartir' ? 'Descargar imagen' : 'Descargar PDF'}</Button>
              </div>
            </div>
          </section>}
      {panel === 'adjust' && <section aria-labelledby="adjust-panel-title" className="ax-drop-in rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 id="adjust-panel-title" className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Ajustar puntos · {current.name}</h2>
                <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Los puntos de los partidos no cambian: el ajuste se suma o resta al total y queda en el historial.</p>
              </div>
              <IconButton icon={X} label="Cerrar" size={36} onClick={() => setPanel(null)} />
            </div>
            <div className="mt-4 divide-y divide-[var(--ax-line)]">
              {current.rows.map((row) => {
                const value = Number(draftAdjustments[row.team.id] ?? row.adjustment)
                const set = (next: number) => setDraftAdjustments((currentDraft) => ({ ...currentDraft, [row.team.id]: next }))
                return <div key={row.team.id} className="flex items-center gap-3 py-2.5">
                  <TeamCrest team={row.team} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{row.team.name}</p>
                    <p className="text-xs text-[var(--ax-muted)]">{row.points} de partidos · total <b className="font-semibold text-[var(--ax-text)]">{row.points + value}</b></p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton icon={Minus} label={`Restar un punto a ${row.team.name}`} size={36} onClick={() => set(value - 1)} />
                    <input type="number" aria-label={`Ajuste de ${row.team.name}`} value={value} onChange={(event) => set(Number(event.target.value))} className={cx(inputClass.replace('w-full', ''), 'h-9 w-14 shrink-0 px-1 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none', value < 0 && 'text-[var(--ax-danger-text)]', value > 0 && 'text-[var(--ax-accent-text)]')} />
                    <IconButton icon={Plus} label={`Sumar un punto a ${row.team.name}`} size={36} onClick={() => set(value + 1)} />
                  </div>
                </div>
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block"><FieldLabel>Motivo del ajuste</FieldLabel><textarea autoComplete="off" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ejemplo: alineación indebida en la fecha 2" maxLength={200} rows={3} className={cx(inputClass, 'resize-none')} /></label>
              <label className="block"><FieldLabel>Contraseña de la cuenta</FieldLabel><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className={inputClass} /></label>
            </div>
            <div className="mt-4 flex flex-col-reverse gap-2 border-t border-[var(--ax-line)] pt-4 sm:flex-row sm:justify-end">
              <Button size="sm" variant="ghost" onClick={() => setPanel(null)}>Cancelar</Button>
              <Button size="sm" variant="primary" icon={Check} disabled={saving} onClick={() => void saveAdjustments()}>{saving ? 'Guardando…' : 'Guardar ajustes'}</Button>
            </div>
          </section>}
    </>
  )
}
