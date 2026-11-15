import { redirect } from 'next/navigation'

// Administrar equipo: plantilla y convocatorias son ahora pestañas de la vista del equipo (Mi equipo).
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default async function TrainerTeamRedirect({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { id } = await params
  const { tab } = await searchParams
  redirect(`/mi-equipo/${encodeURIComponent(id)}?tab=${tab === 'convocatorias' ? 'convocatorias' : 'plantilla'}`)
}
