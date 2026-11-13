import { Plus, RotateCcw, X } from 'lucide-react'
import { Button, FieldLabel, inputClass } from '../../../../../mi-equipo/ui'
import { PaletteGrid } from '../../../palette-grid'
import type { PersonaltypessheetVm } from '../../_hooks/personal-types-sheet-vm'
import { PersonaltypessheetRows } from './personal-types-rows'

export function PersonaltypessheetBlock1({ vm }: { vm: PersonaltypessheetVm }) {
  const {
    onClose,
    confirmReset,
    setConfirmReset,
    newLabel,
    setNewLabel,
    newColor,
    setNewColor,
    busy,
    message,
    add,
    reset,
  } = vm
  return (
    <>
      <header className={'flex shrink-0 items-center gap-2 border-b border-[var(--ax-line)] bg-gradient-to-r from-[var(--ax-accent-soft)] ' +
        'via-[var(--ax-surface-raised)] to-[var(--ax-surface-raised)] py-2 pl-4 pr-2'}>
        <h2 id="tipos-titulo" className="min-w-0 flex-1 truncate font-display text-[22px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
          Tipos de evento
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar tipos de evento"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
        {message && (
          <p role="status" className={`mb-3 text-sm ${message.tone === 'danger' ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-accent-text)]'}`}>
            {message.text}
          </p>
        )}
        <p className="mb-3 text-xs text-[var(--ax-muted)]">Mantén presionado un tipo y muévelo para cambiar su lugar. Así también se ordenan los filtros del calendario.</p>

        <PersonaltypessheetRows vm={vm} />

        <div className="mt-6 space-y-3 rounded-[14px] border border-[var(--ax-line)] p-4">
          <FieldLabel>Nueva etiqueta</FieldLabel>
          <input
            className={inputClass}
            placeholder="Ej. Práctica de tiro"
            maxLength={40}
            value={newLabel}
            onChange={(event) => setNewLabel(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                void add()
              }
            }}
            aria-label="Nombre de la nueva etiqueta"
          />
          <PaletteGrid value={newColor} label="Color del nuevo tipo" onPick={setNewColor} />
          <div className="flex justify-end">
            <Button variant="primary" icon={Plus} disabled={busy} onClick={() => void add()}>
              Guardar etiqueta
            </Button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ax-line)] pt-4">
          {confirmReset ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--ax-text-secondary)]">¿Restablecer los nombres originales de los 5 tipos predefinidos? Tus tipos propios no cambian.</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>
                  Cancelar
                </Button>
                <Button size="sm" variant="danger" disabled={busy} onClick={() => void reset()}>
                  Restablecer
                </Button>
              </div>
            </div>
          ) : (
            <Button variant="secondary" icon={RotateCcw} onClick={() => setConfirmReset(true)}>
              Restablecer nombres predefinidos
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
