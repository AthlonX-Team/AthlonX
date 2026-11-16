import { redirect } from 'next/navigation'

// Nosotros ahora vive en la portada, debajo del inicio. Esta ruta se conserva para los enlaces que ya existen.
export default function NosotrosPage() {
  redirect('/#que-es')
}
