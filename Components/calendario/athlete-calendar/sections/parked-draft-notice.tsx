import type { AthleteVm } from '../vm'

export function ParkedDraftNotice({ vm }: { vm: AthleteVm }) {
  const { items, parkedDraft, resumeParkedDraft } = vm
  return (
    <>
      {parkedDraft && (
        <button
          type="button"
          onClick={resumeParkedDraft}
          className={'fixed bottom-4 left-4 z-40 flex cursor-pointer items-center gap-2 rounded-[10px] border border-[var(--ax-line-strong)] ' +
            'bg-[var(--ax-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ax-text)] shadow-[var(--ax-shadow-pop)] hover:bg-[var(--ax-hover)] ' +
            'sm:bottom-6 sm:left-6'}
        >
          <span className="text-[var(--ax-accent)]" aria-hidden="true">
            ●
          </span>
          Reanudar borrador{parkedDraft.title.trim() ? ` · ${parkedDraft.title.trim()}` : ''}
        </button>
      )}
    </>
  )
}
