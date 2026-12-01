import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { detectFileType, extensionMatches } from '../../../../lib/file-signature'
import { getBucket, rutaSegura, R2_PUBLIC_URL } from '../../../../lib/server/r2'
import { logRouteError } from '../../../../lib/server/route-errors'

// Sube un archivo a Cloudflare R2. Quién puede escribir dónde lo decide la base de
// datos, no esta ruta: para imágenes pregunta a can_upload_profile_image y para
// documentos médicos exige que la carpeta sea la de la propia persona, igual que
// hacían las políticas de Supabase Storage.

const MAX_BYTES = 5 * 1024 * 1024
const TIPOS_IMAGEN = ['image/webp', 'image/jpeg', 'image/png']
const TIPOS_DOCUMENTO = ['application/pdf', 'image/jpeg', 'image/png']
const CARPETAS_FINANZA = ['comprobantes', 'contratos']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function error(mensaje: string, estado: number) {
  return NextResponse.json({ error: mensaje }, { status: estado })
}

export async function POST(request: Request) {
  const sesion = await caller(request)
  if (!sesion) return error('Inicia sesión para subir archivos.', 401)
  const { client, user } = sesion

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return error('No se pudo leer el archivo.', 400)
  }

  const archivo = form.get('archivo')
  const tipo = String(form.get('tipo') ?? '')
  const ruta = String(form.get('ruta') ?? '')
  const equipo = form.get('equipo') ? String(form.get('equipo')) : null

  if (!(archivo instanceof File)) return error('Falta el archivo.', 400)
  if (archivo.size === 0) return error('El archivo está vacío.', 400)
  if (archivo.size > MAX_BYTES) return error('Cada archivo puede pesar hasta 5 MB.', 413)
  if (!rutaSegura(ruta)) return error('La ruta del archivo no es válida.', 400)

  let bucket: 'public' | 'private'
  let cacheControl: string | undefined

  if (tipo === 'imagen') {
    if (!TIPOS_IMAGEN.includes(archivo.type)) return error('Solo se aceptan imágenes WebP, JPG o PNG.', 415)
    // La base decide si esta persona puede escribir en esa carpeta.
    const { data: permitido, error: fallo } = await client.rpc('can_upload_profile_image', { object_name: ruta })
    if (fallo) return error(fallo.message, 403)
    if (permitido !== true) return error('No puedes cambiar esta imagen.', 403)
    bucket = 'public'
    cacheControl = 'public, max-age=604800'
  } else if (tipo === 'salud') {
    if (!TIPOS_DOCUMENTO.includes(archivo.type)) return error('Solo se aceptan PDF, JPG o PNG.', 415)
    // Un documento de salud vive en la carpeta de su dueño y nadie más escribe ahí.
    if (!ruta.startsWith(`${user.id}/`)) return error('Solo puedes subir documentos a tu propio historial.', 403)
    bucket = 'private'
  } else if (tipo === 'finanza') {
    if (!TIPOS_DOCUMENTO.includes(archivo.type)) return error('Solo se aceptan PDF, JPG o PNG.', 415)
    const partes = ruta.split('/')
    if (partes.length !== 3 || !UUID.test(partes[0]) || !CARPETAS_FINANZA.includes(partes[1])) {
      return error('La ruta del archivo no es válida.', 400)
    }
    // La base decide si este equipo puede guardar comprobantes o contratos.
    const { data: permitido, error: fallo } = await client.rpc('can_write_team_finance', { p_team: partes[0] })
    if (fallo) return error(fallo.message, 403)
    if (permitido !== true) return error('No puedes subir archivos a las finanzas de este equipo.', 403)
    bucket = 'private'
  } else if (tipo === 'sesion') {
    if (!TIPOS_DOCUMENTO.includes(archivo.type)) return error('Solo se aceptan PDF, JPG o PNG.', 415)
    const partes = ruta.split('/')
    if (partes.length !== 3 || partes[0] !== 'sesiones' || !UUID.test(partes[1])) {
      return error('La ruta del archivo no es válida.', 400)
    }
    // Solo el entrenador o el owner planifica sesiones; lo decide la base.
    const { data: rol, error: fallo } = await client.rpc('calendar_team_role', { p_team: partes[1] })
    if (fallo) return error(fallo.message, 403)
    if (rol !== 'owner' && rol !== 'entrenador') return error('No puedes planificar sesiones de este equipo.', 403)
    bucket = 'private'
  } else {
    return error('Tipo de archivo no permitido.', 400)
  }

  let datos: Uint8Array
  try {
    datos = new Uint8Array(await archivo.arrayBuffer())
  } catch {
    return error('No se pudo leer el archivo.', 400)
  }
  // El tipo lo declara el navegador: se comprueba con los primeros bytes del archivo y con la extensión del nombre.
  const tipoReal = detectFileType(datos)
  if (!tipoReal || tipoReal !== archivo.type) return error('El archivo no es lo que dice ser. Sube una imagen o un PDF válido.', 415)
  if (!extensionMatches(ruta, tipoReal)) return error('La extensión del archivo no coincide con su contenido.', 400)

  try {
    const destino = await getBucket(bucket)
    await destino.put(ruta, datos, { httpMetadata: { contentType: tipoReal, cacheControl } })
  } catch (fallo) {
    logRouteError('archivos/subir', fallo)
    return error(fallo instanceof Error ? fallo.message : 'No se pudo guardar el archivo.', 500)
  }

  // Registro propio del consumo: Cloudflare no entrega el uso de R2 sin token de facturación.
  const { error: registro } = await client.from('storage_uploads').upsert(
    {
      bucket,
      path: ruta,
      bytes: archivo.size,
      content_type: archivo.type,
      team_id: equipo,
      owner_id: user.id,
      deleted_at: null,
    },
    { onConflict: 'bucket,path' }
  )
  if (registro) logRouteError('archivos/subir: registro', registro)

  return NextResponse.json({
    ruta,
    bytes: archivo.size,
    url: bucket === 'public' ? `${R2_PUBLIC_URL}/${ruta}` : null,
  })
}
