import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contáctanos | AthlonX',
  description: 'Escríbenos a AthlonX para consultas sobre torneos, equipos, organizaciones o planes.',
}

export default function ContactanosLayout({ children }: { children: React.ReactNode }) {
  return children
}
