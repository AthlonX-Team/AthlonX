import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { getBucket, rutaSegura } from '../../../../lib/server/r2'
import { logRouteError } from '../../../../lib/server/route-errors'

// Borra una foto de ejercicio propio de Cloudflare R2. Solo se puede borrar lo que está en la
// carpeta de la propia persona: ejercicio/<su id>/<archivo>.

function error(mensaje: string, estado: number) {
  return NextResponse.json({ error: mensaje }, { status: estado })
}

export async function POST(request: Request) {
  const sesion = await caller(request)
  if (!sesion) return error('Inicia sesión para borrar archivos.', 401)
  const { client, user } = sesion

  let ruta = ''
  try {
    const cuerpo = await request.json()
    ruta = String(cuerpo?.ruta ?? '')
  } catch {
    return error('No se pudo leer la petición.', 400)
  }

  if (!rutaSegura(ruta)) return error('La ruta del archivo no es válida.', 400)
  if (!ruta.startsWith(`ejercicio/${user.id}/`)) return error('No puedes borrar este archivo.', 403)

  try {
    const destino = await getBucket('public')
    await destino.delete(ruta)
  } catch (fallo) {
    logRouteError('archivos/borrar', fallo)
    return error(fallo instanceof Error ? fallo.message : 'No se pudo borrar el archivo.', 500)
  }

  // Registro propio del consumo: el archivo ya no cuenta.
  const { error: registro } = await client
    .from('storage_uploads')
    .update({ deleted_at: new Date().toISOString() })
    .eq('bucket', 'public')
    .eq('path', ruta)
  if (registro) logRouteError('archivos/borrar: registro', registro)

  return NextResponse.json({ ok: true, registro: !registro })
}
