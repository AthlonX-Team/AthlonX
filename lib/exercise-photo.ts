import { FOTO_MAX_BYTES, FOTO_MAX_LADO, FOTO_TIPOS } from './exercises'
import { borrarFotoPublica, subirArchivo } from './file-upload'
import { supabase } from './supabase'

const EXTENSIONES: Record<string, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' }

// Devuelve el motivo por el que la foto no sirve, o null si cumple tipo, peso y dimensiones.
// El servidor también limita tipo y peso; las dimensiones solo se validan aquí.
export async function validarFotoEjercicio(archivo: File): Promise<string | null> {
  if (!FOTO_TIPOS.includes(archivo.type)) return 'Solo se aceptan imágenes WebP, JPG o PNG.'
  if (archivo.size > FOTO_MAX_BYTES) return `La foto puede pesar hasta ${FOTO_MAX_BYTES / (1024 * 1024)} MB.`
  try {
    const imagen = await createImageBitmap(archivo)
    const { width, height } = imagen
    imagen.close()
    if (width > FOTO_MAX_LADO || height > FOTO_MAX_LADO) {
      return `La foto puede medir hasta ${FOTO_MAX_LADO} px por lado. La tuya mide ${width} x ${height}.`
    }
  } catch {
    return 'No se pudo leer la imagen.'
  }
  return null
}

// Sube la foto a la carpeta de la persona. Cada subida lleva un nombre nuevo para no heredar la caché de la anterior.
export async function subirFotoEjercicio(archivo: File): Promise<string> {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Inicia sesión para subir la foto.')
  const nombre = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${EXTENSIONES[archivo.type]}`
  const resultado = await subirArchivo({ archivo, tipo: 'imagen', ruta: `ejercicio/${data.user.id}/${nombre}` })
  if (!resultado.url) throw new Error('No se pudo obtener la dirección de la foto.')
  return resultado.url
}

// Borra el archivo de una foto que el ejercicio ya no usa. La ruta es lo que va después del dominio.
export async function borrarFotoEjercicio(url: string) {
  await borrarFotoPublica(new URL(url).pathname.replace(/^\//, ''))
}

// Borra el archivo de una foto sobrante y devuelve un aviso si no se pudo.
// No lanza: el cambio principal ya se hizo y el aviso se muestra aparte.
export async function borrarFotoSobrante(url: string | null | undefined): Promise<string> {
  if (!url) return ''
  try {
    await borrarFotoEjercicio(url)
    return ''
  } catch (fallo) {
    return `No se pudo borrar el archivo de la foto${fallo instanceof Error ? `: ${fallo.message}` : ''}.`
  }
}
