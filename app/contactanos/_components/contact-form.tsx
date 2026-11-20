'use client'

import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa6'
import { ATHLONX_WHATSAPP_NUMBER } from '../../../Components/site-footer'
import { EMAIL_MAX_LENGTH } from '../../../lib/email'

type ContactForm = { topic: string; name: string; email: string; phone: string; organization: string; message: string }

const emptyForm: ContactForm = { topic: '', name: '', email: '', phone: '', organization: '', message: '' }
const topics = ['Planes y pagos', 'Torneos y ligas', 'Mi equipo', 'Soporte', 'Otro']

// Arma el texto que se envía por WhatsApp con los datos del formulario.
function buildWhatsAppMessage(form: ContactForm) {
  const lines: (string | null)[] = [
    'Hola AthlonX, quiero más información.',
    '',
    form.topic ? `Tema: ${form.topic}` : null,
    `Nombre: ${form.name}`,
    form.email ? `Correo: ${form.email}` : null,
    form.phone ? `Teléfono: ${form.phone}` : null,
    form.organization ? `Organización o equipo: ${form.organization}` : null,
    '',
    form.message,
  ]
  return lines.filter((line): line is string => line !== null).join('\n')
}

const inputClass =
  'w-full rounded-[10px] border border-white/15 bg-[#061019]/80 px-4 py-3 text-[15px] text-white outline-none transition-colors placeholder:text-slate-500 hover:border-white/25 focus:border-[#B4FF45]/70 focus:ring-2 focus:ring-[#B4FF45]/15'

function Field({ label, optional, children }: { label: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-200">
        {label}
        {optional && <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-medium text-slate-400">Opcional</span>}
      </span>
      {children}
    </label>
  )
}

// Formulario de contacto: al enviar abre WhatsApp con el mensaje ya escrito.
export function ContactForm() {
  const [form, setForm] = useState<ContactForm>(emptyForm)
  const update = (field: keyof ContactForm, value: string) => setForm((current) => ({ ...current, [field]: value }))

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const url = `https://wa.me/${ATHLONX_WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage(form))}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <form onSubmit={handleSubmit} aria-labelledby="contacto-form-titulo" className="relative overflow-hidden rounded-[20px] border border-white/10 bg-[#061019]/85 p-6 backdrop-blur-sm md:p-10">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B4FF45] to-transparent" />
      <h2 id="contacto-form-titulo" className="font-display text-4xl uppercase leading-none text-white">Cuéntanos qué necesitas</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">Te respondemos por WhatsApp. Los campos marcados como opcionales puedes dejarlos vacíos.</p>

      <fieldset className="mt-8">
        <legend className="mb-3 text-sm font-semibold text-slate-200">¿Sobre qué quieres hablar?</legend>
        <div className="flex flex-wrap gap-2">
          {topics.map((topic) => {
            const active = form.topic === topic
            return (
              <button
                key={topic}
                type="button"
                aria-pressed={active}
                onClick={() => update('topic', active ? '' : topic)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active ? 'border-[#B4FF45] bg-[#B4FF45] text-[#07131e]' : 'border-white/15 text-slate-200 hover:border-white/30 hover:bg-white/[0.04]'
                }`}
              >
                {topic}
              </button>
            )
          })}
        </div>
      </fieldset>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Field label="Nombre">
          <input required autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Tu nombre completo" className={inputClass} />
        </Field>
        <Field label="Correo" optional>
          <input type="email" maxLength={EMAIL_MAX_LENGTH} autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="tu@correo.com" className={inputClass} />
        </Field>
        <Field label="Teléfono" optional>
          <input type="tel" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} placeholder="+507 0000-0000" className={inputClass} />
        </Field>
        <Field label="Organización o equipo" optional>
          <input autoComplete="organization" value={form.organization} onChange={(e) => update('organization', e.target.value)} placeholder="Nombre de tu equipo o institución" className={inputClass} />
        </Field>
      </div>
      <div className="mt-5">
        <Field label="Mensaje">
          <textarea required rows={5} value={form.message} onChange={(e) => update('message', e.target.value)} placeholder="Cuéntanos qué necesitas organizar" className={`${inputClass} resize-none`} />
        </Field>
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-slate-400">Se abrirá WhatsApp con tu mensaje listo para enviar.</p>
        <button
          type="submit"
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B4FF45] px-7 py-3.5 font-bold text-[#10151b] transition-colors hover:bg-[#c8ff7a]"
        >
          <FaWhatsapp size={18} aria-hidden="true" />
          Enviar por WhatsApp
          <ArrowUpRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
