import { redirect } from 'next/navigation'

// Atleta: sus equipos, convocatorias y cuota están ahora en la vista de cada equipo (Mi equipo).
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default function AthleteRedirect() {
  redirect('/mi-equipo')
}
