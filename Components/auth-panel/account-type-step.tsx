'use client'

import { Building2, ChevronLeft, UserRound, Users } from 'lucide-react'
import { AccountType } from './types'

export function AccountTypeStep({ onSelect, direction, disabled }: { onSelect: (type: AccountType) => void; direction: 'forward' | 'back'; disabled: boolean }) {
  const options: { type: AccountType; title: string; text: string; Icon: typeof UserRound }[] = [
    { type: 'persona', title: 'Persona', text: 'Atletas, entrenadores, staff o directivos que participan o siguen torneos.', Icon: UserRound },
    { type: 'equipo', title: 'Equipo', text: 'Un equipo con su disciplina, ciudad y plantilla.', Icon: Users },
    { type: 'organizacion', title: 'Organización', text: 'Instituciones, ligas o federaciones que organizan torneos y disciplinas.', Icon: Building2 },
  ]

  return (
    <div className={`space-y-3 ${direction === 'back' ? 'athlonx-step-back' : 'athlonx-step'}`}>
      <div className="grid gap-3">
        {options.map(({ type, title, text, Icon }) => (
          <button
            key={type}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(type)}
            className={'group flex cursor-pointer items-center gap-4 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4 text-left ' +
              'transition-colors duration-200 hover:border-[var(--ax-accent-line)] hover:bg-[var(--ax-hover)] focus-visible:outline-2 ' +
              'focus-visible:outline-offset-2 focus-visible:outline-[var(--ax-accent)] active:scale-[.99] disabled:pointer-events-none'}
          >
            <span className={'flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)] transition-colors ' +
              'duration-200 group-hover:bg-[var(--ax-accent)] group-hover:text-[var(--ax-on-accent)]'}>
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold text-[var(--ax-text)]">{title}</span>
              <span className="mt-0.5 block text-[13px] leading-[18px] text-[var(--ax-muted)]">{text}</span>
            </span>
            <ChevronLeft
              size={18}
              aria-hidden="true"
              className="shrink-0 rotate-180 text-[var(--ax-muted)] transition duration-200 group-hover:translate-x-0.5 group-hover:text-[var(--ax-accent-text)]"
            />
          </button>
        ))}
      </div>
    </div>
  )
}

// Disciplinas de una organización. Con muchas disciplinas aparece un buscador y la lista tiene desplazamiento.
