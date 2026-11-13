
import { Pencil } from 'lucide-react';
import { FieldLabel, Segment } from '../../../mi-equipo/ui';
import { teamEventTypes } from '../utils';
import type { AthleteVm } from '../vm';

export function EditorPersonalFields({ vm }: { vm: AthleteVm }) {
  const { defaultPersonalId, editor, items, setEditor, setTypesOpen, types } = vm
  return (
    <>
            {editor.scope === 'personal' && (
              <div className="md:col-span-2">
                <FieldLabel>Tipo de evento</FieldLabel>
                <div className="flex flex-wrap items-center gap-2">
                  {types.map((type) => {
                    const active = (editor.typeId ?? defaultPersonalId) === type.id
                    return (
                      <button
                        key={type.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setEditor({ ...editor, typeId: type.id })}
                        className={`inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-semibold transition-colors ${active ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-text)]' : 'border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)]'}`}
                      >
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: type.color }} />
                        {type.label}
                      </button>
                    )
                  })}
                  <button type="button" onClick={() => setTypesOpen(true)} aria-label="Editar tipos de evento" className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--ax-line-strong)] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]">
                    <Pencil size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
            {editor.scope !== 'personal' && (
              <div className="md:col-span-2">
                <FieldLabel>Tipo de evento</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {teamEventTypes.map((t) => (
                    <Segment key={t.id} active={editor.eventType === t.id} label={t.label} onClick={() => setEditor({ ...editor, eventType: t.id })} />
                  ))}
                </div>
              </div>
            )}
    </>
  )
}
