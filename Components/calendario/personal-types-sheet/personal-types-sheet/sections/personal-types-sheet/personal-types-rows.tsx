import { GripVertical, Trash2 } from 'lucide-react'
import { Button, inputClass } from '../../../../../mi-equipo/ui'
import { PaletteGrid } from '../../../palette-grid'
import type { PersonaltypessheetVm } from '../../_hooks/personal-types-sheet-vm'

// Lista de tipos de evento: arrastrar o mover con flechas, renombrar, cambiar color y borrar.
export function PersonaltypessheetRows({ vm }: { vm: PersonaltypessheetVm }) {
  const {
    openColorFor,
    setOpenColorFor,
    confirmDeleteFor,
    setConfirmDeleteFor,
    drafts,
    setDrafts,
    busy,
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
  } = vm
  return (
    <>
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
              className={[
                'space-y-3 px-3 py-3 transition-[transform,box-shadow,background-color] duration-200 ease-[cubic-bezier(.22,.61,.36,1)] select-none',
                lifted ? 'relative z-10 scale-[1.02] rounded-[10px] bg-[var(--ax-surface-raised)]' : '',
              ].join(' ')}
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
    </>
  )
}
