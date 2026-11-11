'use client'

import { abrirArchivoFinanza, subirArchivo } from '../../lib/file-upload'

export * from '../../lib/team-finance'

// Abre un comprobante o contrato. La ruta del servidor comprueba el permiso del equipo.
export async function openFile(path: string) {
  await abrirArchivoFinanza(path)
}

// Los archivos van a Cloudflare R2 por nuestra ruta, que valida el permiso.
export async function uploadFile(teamId: string, folder: string, file: File) {
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const path = `${teamId}/${folder}/${crypto.randomUUID()}-${safe}`
  await subirArchivo({ archivo: file, tipo: 'finanza', ruta: path, equipo: teamId })
  return path
}

