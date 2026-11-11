import { compressImage, type FrameView, type ImageKind } from './image-compress'
import { subirArchivo } from './file-upload'

// Comprime en el navegador y sube a una ruta fija: al cambiar la imagen se reemplaza, sin archivos huérfanos.
// Los archivos viven en Cloudflare R2; Supabase se queda solo con la base de datos.
export async function uploadProfileImage(file: File, kind: ImageKind, folder: string, slot: string, view?: FrameView, margin = 0) {
  const image = await compressImage(file, kind, view, margin)
  const extension = image.mime === 'image/webp' ? 'webp' : image.mime === 'image/png' ? 'png' : 'jpg'
  const path = `${folder}/${slot}.${extension}`
  const subida = await subirArchivo({
    archivo: new File([image.blob], `${slot}.${extension}`, { type: image.mime }),
    tipo: 'imagen',
    ruta: path,
  })
  if (!subida.url) throw new Error('No se pudo guardar la imagen.')
  return `${subida.url}?v=${Date.now()}`
}

export const imageFolders = {
  persona: (userId: string) => `persona/${userId}`,
  jugador: (playerId: string) => `jugador/${playerId}`,
  equipo: (teamId: string) => `equipo/${teamId}`,
  organizacion: (organizationId: string) => `organizacion/${organizationId}`,
  torneo: (tournamentId: string) => `torneo/${tournamentId}`,
}
