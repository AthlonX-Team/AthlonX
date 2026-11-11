import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { getBucket, rutaSegura } from '../../../../lib/server/r2'

// Entrega un documento médico. El permiso NO se decide aquí: se llama a
// log_injury_access, que ya comprueba can_see_athlete_health y lanza excepción si
// la persona no tiene acceso, además de dejar registrada la consulta. Si esa
// llamada falla, no se entrega nada.
//
// Los archivos subidos antes de la mudanza siguen en Supabase: cuando no están en
// R2 se pide un enlace temporal con el cliente de la propia persona, así que las
// políticas de Supabase vuelven a validar el acceso.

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

  try {
    const bucket = await getBucket('private')
    const objeto = await bucket.get(ruta)
    if (objeto) {
      return new NextResponse(objeto.body, {
        headers: {
          'Content-Type': objeto.httpMetadata?.contentType ?? 'application/octet-stream',
          'Content-Disposition': 'inline',
          'Cache-Control': 'private, no-store',
        },
      })
    }
  } catch {
    // Si R2 falla se intenta el archivo antiguo en Supabase.
  }

  // Compatibilidad con lo subido antes de la mudanza.
  const { data, error: fallo } = await client.storage.from('health-documents').createSignedUrl(ruta, 60)
  if (fallo || !data?.signedUrl) return error('No se encontró el documento.', 404)
  return NextResponse.json({ url: data.signedUrl })
}
