import { redirect } from 'next/navigation'

// Árbitro y juez: sus torneos están ahora en Torneos ("Torneos que gestionas").
// La ruta se conserva para los enlaces guardados y para los tipos generados que la referencian.
export default function StaffRedirect() {
  redirect('/eventos')
}
