import { supabase } from './supabase'

// Sube un archivo a Cloudflare R2 pasando por nuestra ruta, que es la que valida
// los permisos contra la base de datos. El navegador nunca escribe en R2 directamente.
export async function subirArchivo({
  archivo,
  tipo,
  ruta,
  equipo,
}: {
  archivo: File
  tipo: 'imagen' | 'salud' | 'finanza' | 'sesion'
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

// Borra una foto de ejercicio de R2. El servidor solo deja borrar lo que está en la carpeta de la propia persona.
export async function borrarFotoPublica(ruta: string) {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Inicia sesión para borrar archivos.')

  const respuesta = await fetch('/api/archivos/borrar', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ruta }),
  })
  const cuerpo = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw new Error(cuerpo?.error ?? 'No se pudo borrar el archivo.')
}

// Abre un archivo privado. La ruta del servidor comprueba el permiso antes de entregarlo.
async function abrirArchivoPrivado(endpoint: string, ruta: string) {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Inicia sesión para ver el documento.')

  const respuesta = await fetch(`${endpoint}?ruta=${encodeURIComponent(ruta)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!respuesta.ok) {
    const cuerpo = await respuesta.json().catch(() => ({}))
    throw new Error(cuerpo?.error ?? 'No se pudo abrir el archivo.')
  }
  const blob = await respuesta.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener')
  // El navegador ya tiene el archivo; se libera la referencia al rato.
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}

// Documento médico: el servidor valida el permiso y deja registrada la consulta.
export function abrirDocumentoSalud(ruta: string) {
  return abrirArchivoPrivado('/api/archivos/salud', ruta)
}

// Comprobante o contrato del equipo.
export function abrirArchivoFinanza(ruta: string) {
  return abrirArchivoPrivado('/api/archivos/finanza', ruta)
}

// Documento del plan de una sesión de entrenamiento.
export function abrirPlanSesion(ruta: string) {
  return abrirArchivoPrivado('/api/archivos/sesion', ruta)
}
