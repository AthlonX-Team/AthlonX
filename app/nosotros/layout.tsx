import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nosotros | AthlonX',
  description: 'Conoce a AthlonX, la plataforma de gestión y rendimiento deportivo para atletas, entrenadores, equipos y organizaciones.',
}

export default function NosotrosLayout({ children }: { children: React.ReactNode }) {
  return children
}
