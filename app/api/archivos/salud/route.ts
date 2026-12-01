import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { getBucket, rutaSegura } from '../../../../lib/server/r2'
import { logRouteError } from '../../../../lib/server/route-errors'

// Entrega un documento médico. El permiso NO se decide aquí: se llama a
// log_injury_access, que ya comprueba can_see_athlete_health y lanza excepción si
// la persona no tiene acceso, además de dejar registrada la consulta. Si esa
// llamada falla, no se entrega nada. Todos los documentos viven en R2 (el bucket
// de Supabase se borró).

const RUTA = /^([0-9a-f-]{36})\/([0-9a-f-]{36})\/(diagnosis|discharge)-/

function error(mensaje: string, estado: number) {
  return NextResponse.json({ error: mensaje }, { status: estado })
}

export async function GET(request: Request) {
  const sesion = await caller(request)
  if (!sesion) return error('Inicia sesión para ver el documento.', 401)
  const { client } = sesion

  const ruta = new URL(request.url).searchParams.get('ruta') ?? ''
  if (!rutaSegura(ruta)) return error('La ruta del documento no es válida.', 400)

  const partes = RUTA.exec(ruta)
  if (!partes) return error('La ruta del documento no es válida.', 400)
  const lesion = partes[2]
  const documento = partes[3]

  // Comprueba el permiso y deja constancia de quién lo abrió.
  const { error: sinAcceso } = await client.rpc('log_injury_access', { p_injury: lesion, p_document: documento })
  if (sinAcceso) return error('No tienes acceso a este documento.', 403)

  let objeto
  try {
    const bucket = await getBucket('private')
    objeto = await bucket.get(ruta)
  } catch (fallo) {
    logRouteError('archivos/salud', fallo)
    return error(fallo instanceof Error ? fallo.message : 'No se pudo leer el documento.', 500)
  }
  if (!objeto) return error('No se encontró el documento.', 404)

  return new NextResponse(objeto.body, {
    headers: {
      'Content-Type': objeto.httpMetadata?.contentType ?? 'application/octet-stream',
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
    },
  })
}
