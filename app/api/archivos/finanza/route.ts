import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { getBucket, rutaSegura } from '../../../../lib/server/r2'
import { logRouteError } from '../../../../lib/server/route-errors'

// Entrega un comprobante o contrato del equipo. El permiso lo decide la base de
// datos con team_finance_access, la misma función que usaba la política de
// Supabase Storage. Todos los archivos viven en R2 (el bucket de Supabase se borró).

const RUTA = /^([0-9a-f-]{36})\/(comprobantes|contratos)\//i

function error(mensaje: string, estado: number) {
  return NextResponse.json({ error: mensaje }, { status: estado })
}

export async function GET(request: Request) {
  const sesion = await caller(request)
  if (!sesion) return error('Inicia sesión para ver el archivo.', 401)
  const { client } = sesion

  const ruta = new URL(request.url).searchParams.get('ruta') ?? ''
  if (!rutaSegura(ruta)) return error('La ruta del archivo no es válida.', 400)

  const partes = RUTA.exec(ruta)
  if (!partes) return error('La ruta del archivo no es válida.', 400)

  const { data: permitido, error: fallo } = await client.rpc('team_finance_access', { p_team: partes[1] })
  if (fallo) return error(fallo.message, 403)
  if (permitido !== true) return error('No tienes acceso a este archivo.', 403)

  let objeto
  try {
    const bucket = await getBucket('private')
    objeto = await bucket.get(ruta)
  } catch (sinAcceso) {
    logRouteError('archivos/finanza', sinAcceso)
    return error(sinAcceso instanceof Error ? sinAcceso.message : 'No se pudo leer el archivo.', 500)
  }
  if (!objeto) return error('No se encontró el archivo.', 404)

  return new NextResponse(objeto.body, {
    headers: {
      'Content-Type': objeto.httpMetadata?.contentType ?? 'application/octet-stream',
      'Content-Disposition': 'inline',
      'Cache-Control': 'private, no-store',
    },
  })
}
