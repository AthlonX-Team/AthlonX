'use client'

import SiteFooter from '../../Components/site-footer'
import { ContactChannels } from './_components/contact-channels'
import { ContactForm } from './_components/contact-form'

export default function ContactanosPage() {
  return (
    <main className="text-white">
      <section className="px-6 pb-12 pt-16 md:px-14 lg:px-24">
        <div className="mx-auto max-w-7xl">
          <p className="font-heading mb-6 text-xs font-semibold uppercase tracking-[.30em] text-slate-300">Contáctanos</p>
          <h1 className="font-display text-6xl font-black uppercase leading-[.9] tracking-wide md:text-8xl">
            Escríbenos y seguimos
            <span className="block text-[#B4FF45]">por WhatsApp</span>
          </h1>
        </div>
      </section>

      <section className="px-6 pb-24 md:px-14 lg:px-24">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-10">
          <ContactForm />
          <ContactChannels />
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
