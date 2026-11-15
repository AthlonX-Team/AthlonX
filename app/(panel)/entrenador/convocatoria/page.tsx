import { redirect } from 'next/navigation'

// Convocatoria del entrenador: está ahora en la pestaña Convocatorias de cada equipo (Mi equipo).
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default function TrainerCallupRedirect() {
  redirect('/mi-equipo')
}
