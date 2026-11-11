import { supabase } from './supabase'

// Sube un archivo a Cloudflare R2 pasando por nuestra ruta, que es la que valida
// los permisos contra la base de datos. El navegador nunca escribe en R2 directamente.
export async function subirArchivo({ archivo, tipo, ruta, equipo }: {
  archivo: File
  tipo: 'imagen' | 'salud'
  ruta: string
  equipo?: string | null
}): Promise<{ ruta: string; bytes: number; url: string | null }> {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Inicia sesión para subir archivos.')

  const form = new FormData()
  form.append('archivo', archivo)
  form.append('tipo', tipo)
  form.append('ruta', ruta)
  if (equipo) form.append('equipo', equipo)

  const respuesta = await fetch('/api/archivos/subir', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  })
  const cuerpo = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw new Error(cuerpo?.error ?? 'No se pudo subir el archivo.')
  return cuerpo
}

// Abre un documento médico. La ruta del servidor comprueba el permiso y registra la consulta.
export async function abrirDocumentoSalud(ruta: string) {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Inicia sesión para ver el documento.')

  const respuesta = await fetch(`/api/archivos/salud?ruta=${encodeURIComponent(ruta)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => ({}))
    throw new Error(cuerpo?.error ?? 'No se pudo abrir el documento.')
  }
  // Los archivos antiguos siguen en Supabase y llegan como enlace temporal.
  const contenido = respuesta.headers.get('content-type') ?? ''
  if (contenido.includes('application/json')) {
    const cuerpo = await respuesta.json()
    if (!cuerpo?.url) throw new Error('No se encontró el documento.')
    window.open(cuerpo.url, '_blank', 'noopener')
    return
  }
  const blob = await respuesta.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  // El navegador ya tiene el archivo; se libera la referencia al rato.
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}
