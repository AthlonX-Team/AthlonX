import { GripVertical, Plus, RotateCcw, Trash2, X } from 'lucide-react'
import { Button, FieldLabel, inputClass } from '../../../../../mi-equipo/ui'
import { PaletteGrid } from '../../../palette-grid'
import type { PersonaltypessheetVm } from '../../_hooks/personal-types-sheet-vm'

export function PersonaltypessheetBlock1({ vm }: { vm: PersonaltypessheetVm }) {
  const {
    onClose,
    openColorFor,
    setOpenColorFor,
    confirmDeleteFor,
    setConfirmDeleteFor,
    confirmReset,
    setConfirmReset,
    drafts,
    setDrafts,
    newLabel,
    setNewLabel,
    newColor,
    setNewColor,
    busy,
    message,
    liftedId,
    rowRefs,
    list,
    rename,
    recolor,
    onRowPointerDown,
    onRowPointerMove,
    onRowPointerUp,
    moveWithKeys,
    remove,
    add,
    reset,
  } = vm
  return (
    <>
      <header className="flex shrink-0 items-center gap-2 border-b border-[var(--ax-line)] bg-gradient-to-r from-[var(--ax-accent-soft)] via-[var(--ax-surface-raised)] to-[var(--ax-surface-raised)] py-2 pl-4 pr-2">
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

        <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
          {list.map((type, index) => {
            const isDefault = type.default_key !== null
            const draft = drafts[type.id] ?? type.label
            const lifted = liftedId === type.id
            return (
              <li
                key={type.id}
                ref={(el) => {
                  rowRefs.current[type.id] = el
                }}
                onPointerDown={(event) => onRowPointerDown(event, type)}
                onPointerMove={onRowPointerMove}
                onPointerUp={() => void onRowPointerUp()}
                onPointerCancel={() => void onRowPointerUp()}
                className={`space-y-3 px-3 py-3 transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(.22,.61,.36,1)] select-none ${lifted ? 'relative z-10 scale-[1.02] rounded-[10px] bg-[var(--ax-surface-raised)]' : ''}`}
                style={{ touchAction: lifted ? 'none' : 'pan-y', WebkitTouchCallout: 'none', boxShadow: lifted ? `0 0 0 1px ${type.color}, 0 14px 32px -12px rgba(2,11,18,.55)` : undefined }}
              >
                <div className="flex items-center gap-3">
                  <div
                    data-grip
                    role="button"
                    tabIndex={0}
                    aria-label={`Mover ${type.label}. Usa las flechas arriba y abajo.`}
                    onKeyDown={(event) => void moveWithKeys(event, index)}
                    className="flex h-9 w-6 shrink-0 cursor-grab items-center justify-center text-[var(--ax-muted)] focus-visible:outline-none focus-visible:text-[var(--ax-text)]"
                  >
                    <GripVertical size={18} aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpenColorFor(openColorFor === type.id ? null : type.id)}
                    aria-label={`Cambiar color de ${type.label}`}
                    aria-expanded={openColorFor === type.id}
                    className="h-7 w-7 shrink-0 cursor-pointer rounded-full border border-[var(--ax-line-strong)]"
                    style={{ background: type.color }}
                  />
                  <input
                    className={`${inputClass} min-w-0 flex-1`}
                    aria-label={`Nombre de ${type.label}`}
                    value={draft}
                    maxLength={40}
                    onChange={(event) => setDrafts({ ...drafts, [type.id]: event.target.value })}
                    onBlur={() => void rename(type)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                    }}
                  />
                  {isDefault ? (
                    <span className="shrink-0 rounded-full border border-[var(--ax-line-strong)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ax-muted)]">Predefinido</span>
                  ) : confirmDeleteFor === type.id ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDeleteFor(null)}>
                        No
                      </Button>
                      <Button size="sm" variant="danger" disabled={busy} onClick={() => void remove(type)}>
                        Borrar
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteFor(type.id)}
                      aria-label={`Borrar ${type.label}`}
                      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-danger-text)] hover:bg-[var(--ax-danger-soft)]"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
                {openColorFor === type.id && <PaletteGrid value={type.color} label={`Color de ${type.label}`} onPick={(color) => void recolor(type, color)} />}
              </li>
            )
          })}
        </ul>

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
