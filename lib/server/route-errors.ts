import { NextResponse } from 'next/server'

// Errores de las rutas de la API. Todo lo inesperado se registra con console.error (queda en los registros de
// Cloudflare), así ningún fallo pasa desapercibido. A la persona se le devuelve el mensaje del error, porque los
// de la base de datos (RAISE) y los de Yappy ya vienen en español y explican qué hacer.
export function logRouteError(route: string, error: unknown) {
  console.error(`[${route}]`, error instanceof Error ? error.message : error)
}

export function routeError(route: string, error: unknown, fallback: string, status = 500) {
  logRouteError(route, error)
  const message = error instanceof Error && error.message ? error.message : fallback
  return NextResponse.json({ error: message }, { status })
}

// Lee el cuerpo JSON de la petición. Devuelve null si no es un objeto JSON válido, para responder 400 en vez de 500.
export async function readJson<T extends object>(request: Request): Promise<T | null> {
  try {
    const body: unknown = await request.json()
    return body && typeof body === 'object' && !Array.isArray(body) ? (body as T) : null
  } catch {
    return null
  }
}

export const invalidBody = () => NextResponse.json({ error: 'No se pudo leer la petición.' }, { status: 400 })
