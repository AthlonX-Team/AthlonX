import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Cliente de Supabase que actúa como la persona que hace la petición: la base de datos
// aplica sus permisos igual que desde el navegador. Aquí nunca se usa la clave de
// servicio, para que ninguna ruta pueda saltarse las reglas por accidente.
export function callerClient(request: Request): SupabaseClient | null {
  const auth = request.headers.get('authorization')
  if (!auth || !auth.toLowerCase().startsWith('bearer ')) return null
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Devuelve el cliente y la persona autenticada, o null si el token no sirve.
export async function caller(request: Request) {
  const client = callerClient(request)
  if (!client) return null
  const { data, error } = await client.auth.getUser()
  if (error || !data.user) return null
  return { client, user: data.user }
}
