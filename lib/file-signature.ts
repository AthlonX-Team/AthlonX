// Tipo real de un archivo según sus primeros bytes (la "firma"). El tipo que manda el navegador lo decide quien
// sube el archivo, así que no basta: la ruta de subida compara las dos cosas y la extensión del nombre.
export type KnownFileType = 'image/png' | 'image/jpeg' | 'image/webp' | 'application/pdf'

export const FILE_EXTENSIONS: Record<KnownFileType, string[]> = {
  'image/png': ['png'],
  'image/jpeg': ['jpg', 'jpeg'],
  'image/webp': ['webp'],
  'application/pdf': ['pdf'],
}

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) => signature.every((byte, index) => bytes[offset + index] === byte)

export function detectFileType(bytes: Uint8Array): KnownFileType | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'image/png'
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg'
  // WebP: "RIFF", 4 bytes de tamaño y "WEBP".
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'image/webp'
  if (startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) return 'application/pdf'
  return null
}

// La extensión del último tramo de la ruta debe corresponder al contenido real (foto.png debe ser un PNG).
export function extensionMatches(path: string, type: KnownFileType) {
  const name = path.split('/').pop() ?? ''
  const dot = name.lastIndexOf('.')
  if (dot <= 0) return false
  return FILE_EXTENSIONS[type].includes(name.slice(dot + 1).toLowerCase())
}
