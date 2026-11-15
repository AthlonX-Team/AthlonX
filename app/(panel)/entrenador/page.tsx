import { redirect } from 'next/navigation'

// Entrenador: plantilla y convocatorias están ahora en la vista de cada equipo (Mi equipo).
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default function TrainerRedirect() {
  redirect('/mi-equipo')
}
