'use client'

import { ChevronDown } from 'lucide-react'
import { useId, useState } from 'react'
import { ReleaseSection as Section } from './types'

// Tema desplegable de una versión. El texto se abre con una transición de altura y opacidad
// (filas de la cuadrícula de 0fr a 1fr), sin medir alturas con JavaScript.
export function ReleaseSection({ section }: { section: Section }) {
  const [open, setOpen] = useState(false)
  const panelId = useId()
  return (
    <div className={`rounded-[14px] border bg-[#061019]/80 backdrop-blur-sm transition-colors duration-300 ${open ? 'border-white/20' : 'border-white/10'}`}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className="flex w-full cursor-pointer select-none items-center justify-between gap-4 rounded-[14px] px-6 py-5 text-left"
        >
          <span className="font-display text-3xl uppercase leading-none tracking-wide text-white">{section.title}</span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className={`shrink-0 text-[#B4FF45] transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p
            className={`whitespace-pre-line px-6 pb-6 text-base leading-7 text-slate-300 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
              open ? 'translate-y-0' : '-translate-y-2'
            }`}
          >
            {section.body}
          </p>
        </div>
      </div>
    </div>
  )
}
