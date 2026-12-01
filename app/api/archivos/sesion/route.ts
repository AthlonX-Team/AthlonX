import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { getBucket, rutaSegura } from '../../../../lib/server/r2'
import { logRouteError } from '../../../../lib/server/route-errors'

// Entrega el documento del plan de una sesión. El permiso lo decide la base de datos
// con can_see_training_plan: lo puede abrir cualquier miembro activo del equipo dueño
// de esa sesión, y solo si el documento está realmente enlazado a una sesión suya.

const RUTA = /^sesiones\/[0-9a-f-]{36}\//i

function error(mensaje: string, estado: number) {
  return NextResponse.json({ error: mensaje }, { status: estado })
}

export async function GET(request: Request) {
  const sesion = await caller(request)
  if (!sesion) return error('Inicia sesión para ver el plan.', 401)
  const { client } = sesion

  const ruta = new URL(request.url).searchParams.get('ruta') ?? ''
  if (!rutaSegura(ruta) || !RUTA.test(ruta)) return error('La ruta del plan no es válida.', 400)

  const { data: permitido, error: fallo } = await client.rpc('can_see_training_plan', { p_path: ruta })
  if (fallo) return error(fallo.message, 403)
  if (permitido !== true) return error('No tienes acceso a este plan.', 403)

  let objeto
  try {
    const bucket = await getBucket('private')
    objeto = await bucket.get(ruta)
  } catch (sinAcceso) {
    logRouteError('archivos/sesion', sinAcceso)
    return error(sinAcceso instanceof Error ? sinAcceso.message : 'No se pudo leer el plan.', 500)
  }
  if (!objeto) return error('No se encontró el plan.', 404)

  return new NextResponse(objeto.body, {
    headers: {
      'Content-Type': objeto.httpMetadata?.contentType ?? 'application/octet-stream',
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
    },
  })
}
