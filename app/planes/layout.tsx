import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Planes | AthlonX',
  description: 'Planes gratis y Pro para atletas, entrenadores, equipos y organizaciones. Compara y elige el tuyo.',
}

export default function PlanesLayout({ children }: { children: React.ReactNode }) {
  return children
}
