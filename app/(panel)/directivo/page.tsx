import { redirect } from 'next/navigation'

// Directivo: sus equipos y organizaciones están ahora en Mi equipo.
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default function DirectorRedirect() {
  redirect('/mi-equipo')
}
