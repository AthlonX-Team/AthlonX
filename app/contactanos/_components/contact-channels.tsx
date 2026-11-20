'use client'

import { Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { FaInstagram, FaWhatsapp } from 'react-icons/fa6'
import { ATHLONX_CONTACT_EMAIL, ATHLONX_WHATSAPP_NUMBER } from '../../../Components/site-footer'

function Channel({ icon, label, value, action }: { icon: ReactNode; label: string; value: string; action: ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-[14px] border border-white/10 bg-[#061019]/85 p-4 backdrop-blur-sm sm:gap-4 sm:p-5">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#B4FF45]/12 text-lg text-[#B4FF45] sm:h-12 sm:w-12 sm:text-xl">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-heading text-xs font-bold uppercase tracking-[.2em] text-slate-400">{label}</p>
        <p className="mt-1 break-all text-sm font-semibold text-white sm:text-lg">{value}</p>
      </div>
      {action}
    </li>
  )
}

const actionClass =
  'inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-sm font-semibold text-slate-200 transition-colors hover:border-[#B4FF45]/50 hover:text-[#B4FF45]'

// Canales directos: WhatsApp, Instagram y correo (el correo se copia, porque los enlaces mailto no siempre abren).
export function ContactChannels() {
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(ATHLONX_CONTACT_EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${ATHLONX_CONTACT_EMAIL}`
    }
  }

  return (
    <aside aria-label="Otros canales" className="space-y-4">
      <p className="font-heading text-xs font-semibold uppercase tracking-[.30em] text-slate-400">O escríbenos directo</p>
      <ul className="grid gap-3">
        <Channel
          icon={<FaWhatsapp />}
          label="WhatsApp"
          value="+507 6559-1976"
          action={
            <a href={`https://wa.me/${ATHLONX_WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className={actionClass}>
              Abrir
            </a>
          }
        />
        <Channel
          icon={<FaInstagram />}
          label="Instagram"
          value="@athlonx.pa"
          action={
            <a href="https://www.instagram.com/athlonx.pa" target="_blank" rel="noopener noreferrer" className={actionClass}>
              Ver
            </a>
          }
        />
        <Channel
          icon={<Mail size={20} />}
          label="Correo"
          value={ATHLONX_CONTACT_EMAIL}
          action={
            <button type="button" onClick={() => void copyEmail()} className={actionClass} aria-label={copied ? 'Correo copiado' : 'Copiar correo'}>
              {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              <span aria-live="polite" className="hidden sm:inline">
                {copied ? 'Copiado' : 'Copiar'}
              </span>
            </button>
          }
        />
      </ul>
    </aside>
  )
}
