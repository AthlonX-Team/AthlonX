import { ChevronDown, ChevronUp, X } from 'lucide-react'
import { EditorScopeFields } from './editor-scope-fields'
import { EditorPersonalFields } from './editor-personal-fields'
import { EditorDetailsFields } from './editor-details-fields'
import { EditorMgmtFields } from './editor-mgmt-fields'
import { EditorFooter } from './editor-footer'
import type { AthleteVm } from '../vm'

export function EditorPanel({ vm }: { vm: AthleteVm }) {
  const { editor, editorMinimized, isMgmt, items, setEditor, setEditorMinimized } = vm
  return (
    <>
      {editor && (
        // Panel flotante tipo borrador: abajo a la derecha en escritorio y como hoja inferior en móvil.
        // Se puede minimizar a su barra de título sin perder lo escrito.
        <section
          role="dialog"
          aria-modal="false"
          aria-labelledby="actividad-editor"
          className={'ax-drop-in fixed inset-x-0 bottom-0 z-40 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[14px] border border-b-0 ' +
            'border-[var(--ax-line-strong)] bg-[var(--ax-surface)] shadow-[var(--ax-shadow-pop)] sm:inset-x-auto sm:right-6 sm:w-[560px] ' +
            'sm:max-h-[min(80vh,720px)]'}
        >
          <header className="flex shrink-0 items-center gap-2 border-b border-[var(--ax-line)] bg-[var(--ax-surface-raised)] py-2 pl-4 pr-2">
            <button type="button" onClick={() => setEditorMinimized(!editorMinimized)} aria-expanded={!editorMinimized} className="flex min-w-0 flex-1 cursor-pointer items-center text-left">
              <h2 id="actividad-editor" className="truncate font-display text-[22px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
                {isMgmt ? (editor.id ? 'Editar evento' : 'Nuevo evento') : editor.id ? 'Editar actividad' : 'Nueva actividad'}
                {editorMinimized && editor.title.trim() ? <span className="ml-2 font-sans text-sm normal-case tracking-normal text-[var(--ax-muted)]">· {editor.title.trim()}</span> : null}
              </h2>
            </button>
            <button
              type="button"
              onClick={() => setEditorMinimized(!editorMinimized)}
              aria-label={editorMinimized ? 'Expandir formulario' : 'Minimizar formulario'}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
            >
              {editorMinimized ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setEditor(null)}
              aria-label="Cerrar formulario"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div hidden={editorMinimized} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <EditorScopeFields vm={vm} />
              <EditorPersonalFields vm={vm} />
              <EditorDetailsFields vm={vm} />
              <EditorMgmtFields vm={vm} />
              <EditorFooter vm={vm} />
            </div>
          </div>
        </section>
      )}
    </>
  )
}
