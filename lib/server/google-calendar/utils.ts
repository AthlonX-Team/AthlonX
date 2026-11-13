import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { AthlonxEvent, Connection, GoogleEvent, SyncConfig } from './types'

export const GOOGLE_SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/calendar.app.created']
export const TIME_ZONE = 'America/Panama'
export const CALENDAR_API = 'https://www.googleapis.com/calendar/v3'
export const FOOTER_MARK = '\n\n— AthlonX'
export function adminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el servidor.')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
export async function loadConfig(admin: SupabaseClient): Promise<SyncConfig> {
  const { data, error } = await admin.rpc('google_sync_config')
  if (error) throw new Error(error.message)
  return data as SyncConfig
}
export function redirectUri(config: SyncConfig, origin: string) {
  return `${(config.site_url || origin).replace(/\/$/, '')}/api/google/callback`
}

// Usuario de la sesión a partir del token que manda el navegador.
export async function userFromRequest(admin: SupabaseClient, request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data } = await admin.auth.getUser(token)
  return data.user ?? null
}
export function isInternalCall(request: Request, config: SyncConfig) {
  const header = request.headers.get('x-athlonx-sync')
  return Boolean(config.sync_secret && header && header === config.sync_secret)
}

// ---------- OAuth ----------
export async function exchangeCode(config: SyncConfig, code: string, redirect: string) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ code, client_id: config.client_id ?? '', client_secret: config.client_secret ?? '', redirect_uri: redirect, grant_type: 'authorization_code' }),
  })
  const data = (await response.json()) as { access_token?: string; refresh_token?: string; expires_in?: number; id_token?: string; error?: string; error_description?: string }
  if (!response.ok || !data.access_token) throw new Error(data.error_description || data.error || 'Google no entregó el permiso.')
  let email: string | null = null
  if (data.id_token) {
    try {
      const payload = JSON.parse(Buffer.from(data.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')) as { email?: string }
      email = payload.email ?? null
    } catch {
      email = null
    }
  }
  return { accessToken: data.access_token, refreshToken: data.refresh_token ?? null, expiresIn: data.expires_in ?? 3600, email }
}
export async function accessTokenFor(admin: SupabaseClient, config: SyncConfig, connection: Connection) {
  const expires = connection.access_token_expires_at ? new Date(connection.access_token_expires_at).getTime() : 0
  if (connection.access_token && expires - Date.now() > 60_000) return connection.access_token
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: config.client_id ?? '', client_secret: config.client_secret ?? '', refresh_token: connection.refresh_token, grant_type: 'refresh_token' }),
  })
  const data = (await response.json()) as { access_token?: string; expires_in?: number; error?: string }
  if (!response.ok || !data.access_token) {
    await admin
      .from('google_calendar_connections')
      .update({
        status: 'error',
        last_error: data.error === 'invalid_grant' ? 'Google retiró el permiso. Vuelve a conectar tu calendario.' : `No se pudo renovar el acceso (${data.error ?? response.status}).`,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', connection.user_id)
    throw new Error('google-token')
  }
  const expiresAt = new Date(Date.now() + (data.expires_in ?? 3600) * 1000).toISOString()
  await admin.from('google_calendar_connections').update({ access_token: data.access_token, access_token_expires_at: expiresAt, status: 'active', last_error: null }).eq('user_id', connection.user_id)
  connection.access_token = data.access_token
  connection.access_token_expires_at = expiresAt
  return data.access_token
}
export async function google(token: string, method: string, path: string, body?: unknown) {
  const response = await fetch(`${CALENDAR_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  let json: unknown = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = null
  }
  return { ok: response.ok, status: response.status, json }
}
export async function revokeToken(token: string) {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, { method: 'POST' }).catch(() => null)
}

// ---------- Conversión entre AthlonX y Google ----------
export function toRfcDateUntil(value: string) {
  return new Date(value)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')
}
export function dateOnlyPanama(value: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}
export function googleBodyFor(event: AthlonxEvent) {
  const footer = event.owner_name ? `${FOOTER_MARK} · ${event.owner_name}` : FOOTER_MARK
  const start = event.all_day ? { date: dateOnlyPanama(event.starts_at) } : { dateTime: new Date(event.starts_at).toISOString(), timeZone: TIME_ZONE }
  const endDate = event.all_day
    ? (() => {
        const d = new Date(event.ends_at)
        if (dateOnlyPanama(event.ends_at) === dateOnlyPanama(event.starts_at)) d.setUTCDate(d.getUTCDate() + 1)
        return { date: dateOnlyPanama(d.toISOString()) }
      })()
    : { dateTime: new Date(event.ends_at).toISOString(), timeZone: TIME_ZONE }
  const recurrence =
    event.repeat_rule === 'none' ? undefined : [`RRULE:FREQ=${event.repeat_rule === 'weekly' ? 'WEEKLY' : 'MONTHLY'}${event.repeat_until ? `;UNTIL=${toRfcDateUntil(event.repeat_until)}` : ''}`]
  return {
    summary: event.title,
    description: `${event.description ?? ''}${footer}`.trim(),
    location: event.location ?? undefined,
    start,
    end: endDate,
    ...(recurrence ? { recurrence } : {}),
    extendedProperties: { private: { athlonx_source: event.source, athlonx_id: event.id } },
    reminders: { useDefault: true },
  }
}

// Huella de lo que hay en Google: sirve para saber si la persona cambió algo después de que AthlonX lo escribió.
export function fingerprint(event: GoogleEvent) {
  const start = event.start?.dateTime ? new Date(event.start.dateTime).getTime() : (event.start?.date ?? '')
  const end = event.end?.dateTime ? new Date(event.end.dateTime).getTime() : (event.end?.date ?? '')
  return JSON.stringify([event.summary ?? '', (event.description ?? '').trim(), event.location ?? '', start, end, (event.recurrence ?? []).join('|')])
}
export function fromGoogle(event: GoogleEvent) {
  const allDay = Boolean(event.start?.date && !event.start?.dateTime)
  const startsAt = event.start?.dateTime ? new Date(event.start.dateTime).toISOString() : new Date(`${event.start?.date}T00:00:00-05:00`).toISOString()
  let endsAt = event.end?.dateTime ? new Date(event.end.dateTime).toISOString() : new Date(`${event.end?.date ?? event.start?.date}T00:00:00-05:00`).toISOString()
  if (allDay) endsAt = new Date(new Date(endsAt).getTime() - 60_000).toISOString()
  const rule = (event.recurrence ?? []).find((line) => line.startsWith('RRULE:')) ?? ''
  const freq = /FREQ=(WEEKLY|MONTHLY)/.exec(rule)?.[1]
  // UNTIL con hora en UTC (20261231T045959Z) es un instante exacto; solo fecha (20261231) es hasta el final de ese día en Panamá.
  const until = /UNTIL=(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?/.exec(rule)
  const repeatUntil = !until
    ? null
    : until[4]
      ? new Date(`${until[1]}-${until[2]}-${until[3]}T${until[4]}:${until[5]}:${until[6]}${until[7] ? 'Z' : '-05:00'}`).toISOString()
      : new Date(`${until[1]}-${until[2]}-${until[3]}T23:59:59-05:00`).toISOString()
  const description = (event.description ?? '').split(FOOTER_MARK)[0].trim()
  return {
    title: event.summary ?? '',
    description,
    location: event.location ?? '',
    startsAt,
    endsAt,
    allDay,
    repeat: freq === 'WEEKLY' ? 'weekly' : freq === 'MONTHLY' ? 'monthly' : 'none',
    repeatUntil: freq ? repeatUntil : null,
  }
}

// ---------- AthlonX → Google ----------
export async function connectionFor(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from('google_calendar_connections').select('*').eq('user_id', userId).maybeSingle()
  return (data as Connection | null) ?? null
}
