import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Novedades | AthlonX',
  description: 'Entérate de las novedades y mejoras de AthlonX: calendario, torneos, marcadores y estadísticas.',
}

export default function NovedadesLayout({ children }: { children: React.ReactNode }) {
  return children
}
