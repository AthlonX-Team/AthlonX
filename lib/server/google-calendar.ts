// Servidor: conexión con Google Calendar y sincronización en los dos sentidos.
// Solo se usa desde las rutas /api/google/* (nunca en el navegador): maneja tokens y la clave de servicio.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export const GOOGLE_SCOPES = ['openid', 'email', 'https://www.googleapis.com/auth/calendar.app.created']
const TIME_ZONE = 'America/Panama'
const CALENDAR_API = 'https://www.googleapis.com/calendar/v3'
const FOOTER_MARK = '\n\n— AthlonX'

export type SyncConfig = { client_id: string | null; client_secret: string | null; sync_secret: string | null; site_url: string | null; api_key?: string | null; geonames_username?: string | null }
type Connection = {
  user_id: string
  google_email: string | null
  refresh_token: string
  access_token: string | null
  access_token_expires_at: string | null
  calendar_id: string | null
  sync_token: string | null
  channel_id: string | null
  channel_resource_id: string | null
  channel_token: string | null
  channel_expires_at: string | null
  status: string
}
type AthlonxEvent = {
  source: 'personal' | 'team' | 'organization'
  id: string
  title: string
  description: string | null
  location: string | null
  starts_at: string
  ends_at: string
  all_day: boolean
  repeat_rule: 'none' | 'weekly' | 'monthly'
  repeat_until: string | null
  owner_name: string | null
  created_by: string | null
}
type GoogleEvent = {
  id: string
  status?: string
  summary?: string
  description?: string
  location?: string
  start?: { dateTime?: string; date?: string }
  end?: { dateTime?: string; date?: string }
  recurrence?: string[]
  recurringEventId?: string
  extendedProperties?: { private?: Record<string, string> }
}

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
  const data = await response.json() as { access_token?: string; refresh_token?: string; expires_in?: number; id_token?: string; error?: string; error_description?: string }
  if (!response.ok || !data.access_token) throw new Error(data.error_description || data.error || 'Google no entregó el permiso.')
  let email: string | null = null
  if (data.id_token) {
    try {
      const payload = JSON.parse(Buffer.from(data.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')) as { email?: string }
      email = payload.email ?? null
    } catch { email = null }
  }
  return { accessToken: data.access_token, refreshToken: data.refresh_token ?? null, expiresIn: data.expires_in ?? 3600, email }
}

async function accessTokenFor(admin: SupabaseClient, config: SyncConfig, connection: Connection) {
  const expires = connection.access_token_expires_at ? new Date(connection.access_token_expires_at).getTime() : 0
  if (connection.access_token && expires - Date.now() > 60_000) return connection.access_token
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: config.client_id ?? '', client_secret: config.client_secret ?? '', refresh_token: connection.refresh_token, grant_type: 'refresh_token' }),
  })
  const data = await response.json() as { access_token?: string; expires_in?: number; error?: string }
  if (!response.ok || !data.access_token) {
    await admin.from('google_calendar_connections').update({ status: 'error', last_error: data.error === 'invalid_grant' ? 'Google retiró el permiso. Vuelve a conectar tu calendario.' : `No se pudo renovar el acceso (${data.error ?? response.status}).`, updated_at: new Date().toISOString() }).eq('user_id', connection.user_id)
    throw new Error('google-token')
  }
  const expiresAt = new Date(Date.now() + (data.expires_in ?? 3600) * 1000).toISOString()
  await admin.from('google_calendar_connections').update({ access_token: data.access_token, access_token_expires_at: expiresAt, status: 'active', last_error: null }).eq('user_id', connection.user_id)
  connection.access_token = data.access_token
  connection.access_token_expires_at = expiresAt
  return data.access_token
}

async function google(token: string, method: string, path: string, body?: unknown) {
  const response = await fetch(`${CALENDAR_API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await response.text()
  let json: unknown = null
  try { json = text ? JSON.parse(text) : null } catch { json = null }
  return { ok: response.ok, status: response.status, json }
}

export async function revokeToken(token: string) {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, { method: 'POST' }).catch(() => null)
}

// ---------- Conversión entre AthlonX y Google ----------

function toRfcDateUntil(value: string) {
  return new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

function dateOnlyPanama(value: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value))
}

export function googleBodyFor(event: AthlonxEvent) {
  const footer = event.owner_name ? `${FOOTER_MARK} · ${event.owner_name}` : FOOTER_MARK
  const start = event.all_day ? { date: dateOnlyPanama(event.starts_at) } : { dateTime: new Date(event.starts_at).toISOString(), timeZone: TIME_ZONE }
  const endDate = event.all_day ? (() => { const d = new Date(event.ends_at); if (dateOnlyPanama(event.ends_at) === dateOnlyPanama(event.starts_at)) d.setUTCDate(d.getUTCDate() + 1); return { date: dateOnlyPanama(d.toISOString()) } })() : { dateTime: new Date(event.ends_at).toISOString(), timeZone: TIME_ZONE }
  const recurrence = event.repeat_rule === 'none'
    ? undefined
    : [`RRULE:FREQ=${event.repeat_rule === 'weekly' ? 'WEEKLY' : 'MONTHLY'}${event.repeat_until ? `;UNTIL=${toRfcDateUntil(event.repeat_until)}` : ''}`]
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
  const start = event.start?.dateTime ? new Date(event.start.dateTime).getTime() : event.start?.date ?? ''
  const end = event.end?.dateTime ? new Date(event.end.dateTime).getTime() : event.end?.date ?? ''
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
  const repeatUntil = !until ? null : until[4]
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

async function connectionFor(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from('google_calendar_connections').select('*').eq('user_id', userId).maybeSingle()
  return (data as Connection | null) ?? null
}

async function pushEvent(admin: SupabaseClient, config: SyncConfig, connection: Connection, event: AthlonxEvent, existingGoogleId: string | null) {
  if (!connection.calendar_id) return
  const token = await accessTokenFor(admin, config, connection)
  const body = googleBodyFor(event)
  const calendar = encodeURIComponent(connection.calendar_id)
  let result = existingGoogleId
    ? await google(token, 'PUT', `/calendars/${calendar}/events/${encodeURIComponent(existingGoogleId)}`, body)
    : await google(token, 'POST', `/calendars/${calendar}/events`, body)
  if (!result.ok && existingGoogleId && (result.status === 404 || result.status === 410)) {
    result = await google(token, 'POST', `/calendars/${calendar}/events`, body)
  }
  if (!result.ok) throw new Error(`Google respondió ${result.status} al guardar un evento.`)
  const saved = result.json as GoogleEvent
  await admin.from('google_event_links').delete().eq('user_id', connection.user_id).eq('source', event.source).eq('event_id', event.id).neq('google_event_id', saved.id)
  await admin.from('google_event_links').upsert({ user_id: connection.user_id, source: event.source, event_id: event.id, google_event_id: saved.id, kind: 'linked', pushed_hash: fingerprint(saved), updated_at: new Date().toISOString() }, { onConflict: 'user_id,google_event_id' })
}

async function deleteGoogleEvent(admin: SupabaseClient, config: SyncConfig, connection: Connection, googleEventId: string) {
  if (connection.calendar_id) {
    const token = await accessTokenFor(admin, config, connection)
    await google(token, 'DELETE', `/calendars/${encodeURIComponent(connection.calendar_id)}/events/${encodeURIComponent(googleEventId)}`)
  }
  await admin.from('google_event_links').delete().eq('user_id', connection.user_id).eq('google_event_id', googleEventId)
}

// Procesa la cola de cambios de AthlonX: crea, actualiza o borra la copia en el calendario de cada persona conectada.
export async function processQueue(admin: SupabaseClient, config: SyncConfig, limit = 40) {
  const { data: jobs } = await admin.rpc('google_claim_queue', { p_limit: limit })
  const list = (jobs ?? []) as Array<{ id: number; source: AthlonxEvent['source']; event_id: string; action: 'upsert' | 'delete' }>
  const latest = new Map<string, (typeof list)[number]>()
  for (const job of list) latest.set(`${job.source}:${job.event_id}`, job)
  const connections = new Map<string, Connection | null>()
  const getConnection = async (userId: string) => {
    if (!connections.has(userId)) connections.set(userId, await connectionFor(admin, userId))
    return connections.get(userId) ?? null
  }

  for (const job of latest.values()) {
    try {
      const { data: links } = await admin.from('google_event_links').select('user_id, google_event_id').eq('source', job.source).eq('event_id', job.event_id)
      const existing = (links ?? []) as Array<{ user_id: string; google_event_id: string }>
      const { data: payload } = job.action === 'upsert' ? await admin.rpc('google_event_payload', { p_source: job.source, p_event: job.event_id }) : { data: [] }
      const event = ((payload ?? []) as AthlonxEvent[])[0]
      const viewers = new Set<string>()
      if (event) {
        const { data: viewerRows } = await admin.rpc('google_event_viewers', { p_source: job.source, p_event: job.event_id })
        for (const row of (viewerRows ?? []) as Array<string | { google_event_viewers: string }>) viewers.add(typeof row === 'string' ? row : row.google_event_viewers)
      }
      for (const link of existing) {
        if (event && viewers.has(link.user_id)) continue
        const connection = await getConnection(link.user_id)
        if (connection) await deleteGoogleEvent(admin, config, connection, link.google_event_id).catch(() => null)
      }
      if (event) {
        for (const userId of viewers) {
          const connection = await getConnection(userId)
          if (!connection || connection.status !== 'active') continue
          const link = existing.find((item) => item.user_id === userId)
          await pushEvent(admin, config, connection, event, link?.google_event_id ?? null).catch(() => null)
        }
      }
    } catch (error) {
      await admin.from('google_sync_queue').update({ last_error: error instanceof Error ? error.message : 'error' }).eq('id', job.id)
      continue
    }
  }
  const ids = list.map((job) => job.id)
  if (ids.length) await admin.from('google_sync_queue').update({ processed_at: new Date().toISOString() }).in('id', ids)
  return ids.length
}

// ---------- Google → AthlonX ----------

// Lee lo que cambió en el calendario "AthlonX" de Google desde la última vez y lo aplica en AthlonX.
export async function syncFromGoogle(admin: SupabaseClient, config: SyncConfig, userId: string) {
  const { data: locked } = await admin.rpc('google_try_lock', { p_user: userId })
  if (!locked) return 0
  const connection = await connectionFor(admin, userId)
  try {
    if (!connection?.calendar_id || connection.status !== 'active') return 0
    const token = await accessTokenFor(admin, config, connection)
    const calendar = encodeURIComponent(connection.calendar_id)
    let pageToken: string | undefined
    let syncToken = connection.sync_token
    let nextSyncToken: string | undefined
    let changes = 0
    do {
      const params = new URLSearchParams({ showDeleted: 'true', maxResults: '250' })
      if (syncToken) params.set('syncToken', syncToken)
      if (pageToken) params.set('pageToken', pageToken)
      const result = await google(token, 'GET', `/calendars/${calendar}/events?${params}`)
      if (result.status === 410) { syncToken = null; pageToken = undefined; continue }
      if (!result.ok) throw new Error(`Google respondió ${result.status} al leer cambios.`)
      const page = result.json as { items?: GoogleEvent[]; nextPageToken?: string; nextSyncToken?: string }
      for (const item of page.items ?? []) {
        if (item.recurringEventId) continue // Excepciones de una sola fecha: no se aplican en AthlonX.
        changes += await applyGoogleChange(admin, config, connection, item)
      }
      pageToken = page.nextPageToken
      nextSyncToken = page.nextSyncToken
    } while (pageToken)
    await admin.from('google_calendar_connections').update({ sync_token: nextSyncToken ?? syncToken, last_synced_at: new Date().toISOString(), sync_lock_at: null }).eq('user_id', userId)
    return changes
  } finally {
    await admin.from('google_calendar_connections').update({ sync_lock_at: null }).eq('user_id', userId)
  }
}

async function applyGoogleChange(admin: SupabaseClient, config: SyncConfig, connection: Connection, item: GoogleEvent) {
  const { data: linkRow } = await admin.from('google_event_links').select('source, event_id, kind, pushed_hash').eq('user_id', connection.user_id).eq('google_event_id', item.id).maybeSingle()
  const link = linkRow as { source: AthlonxEvent['source'] | null; event_id: string | null; kind: string; pushed_hash: string | null } | null
  const cancelled = item.status === 'cancelled'

  if (!link) {
    if (cancelled) return 0
    const data = fromGoogle(item)
    await admin.rpc('google_import_event', { p_user: connection.user_id, p_google_id: item.id, p_title: data.title, p_description: data.description, p_location: data.location, p_starts: data.startsAt, p_ends: data.endsAt, p_all_day: data.allDay, p_repeat: data.repeat, p_repeat_until: data.repeatUntil, p_hash: fingerprint(item) })
    return 1
  }
  if (link.kind === 'ignored' || !link.source || !link.event_id) return 0
  if (!cancelled && link.pushed_hash === fingerprint(item)) return 0 // Lo escribió AthlonX: no es un cambio de la persona.

  const data = cancelled ? null : fromGoogle(item)
  const { data: outcome } = await admin.rpc('google_apply_change', {
    p_user: connection.user_id, p_source: link.source, p_event: link.event_id, p_delete: cancelled,
    p_title: data?.title ?? null, p_description: data?.description ?? null, p_location: data?.location ?? null,
    p_starts: data?.startsAt ?? null, p_ends: data?.endsAt ?? null, p_all_day: data?.allDay ?? null,
    p_repeat: data?.repeat ?? null, p_repeat_until: data?.repeatUntil ?? null, p_hash: cancelled ? null : fingerprint(item),
  })
  if (outcome === 'applied') return 1
  // No es quien creó el evento: se vuelve a poner la versión de AthlonX en su calendario.
  const { data: payload } = await admin.rpc('google_event_payload', { p_source: link.source, p_event: link.event_id })
  const event = ((payload ?? []) as AthlonxEvent[])[0]
  if (event) await pushEvent(admin, config, connection, event, cancelled ? null : item.id).catch(() => null)
  else await admin.from('google_event_links').delete().eq('user_id', connection.user_id).eq('google_event_id', item.id)
  return 0
}

// ---------- Conectar, avisos de cambios y desconectar ----------

export async function setupConnection(admin: SupabaseClient, config: SyncConfig, userId: string, tokens: { accessToken: string; refreshToken: string | null; expiresIn: number; email: string | null }) {
  const existing = await connectionFor(admin, userId)
  const refreshToken = tokens.refreshToken ?? existing?.refresh_token
  if (!refreshToken) throw new Error('Google no entregó el permiso permanente. Vuelve a intentar la conexión.')
  const base = {
    user_id: userId, google_email: tokens.email, refresh_token: refreshToken, access_token: tokens.accessToken,
    access_token_expires_at: new Date(Date.now() + tokens.expiresIn * 1000).toISOString(), status: 'active', last_error: null,
    updated_at: new Date().toISOString(),
  }
  await admin.from('google_calendar_connections').upsert(base, { onConflict: 'user_id' })
  const connection = (await connectionFor(admin, userId))!

  // Calendario propio "AthlonX" (si ya existía y sigue en Google, se reutiliza).
  let calendarId = connection.calendar_id
  if (calendarId) {
    const check = await google(tokens.accessToken, 'GET', `/calendars/${encodeURIComponent(calendarId)}`)
    if (!check.ok) calendarId = null
  }
  if (!calendarId) {
    const created = await google(tokens.accessToken, 'POST', '/calendars', { summary: 'AthlonX', description: 'Actividades y eventos de AthlonX.', timeZone: TIME_ZONE })
    if (!created.ok) throw new Error(`No se pudo crear el calendario AthlonX (Google respondió ${created.status}).`)
    calendarId = (created.json as { id: string }).id
    await admin.from('google_event_links').delete().eq('user_id', userId)
  }
  await admin.from('google_calendar_connections').update({ calendar_id: calendarId, sync_token: null }).eq('user_id', userId)
  connection.calendar_id = calendarId

  // Primera carga: todos los eventos que la persona ve en AthlonX.
  const { data: events } = await admin.rpc('google_events_for_user', { p_user: userId })
  const { data: links } = await admin.from('google_event_links').select('source, event_id, google_event_id').eq('user_id', userId)
  const linkList = (links ?? []) as Array<{ source: string; event_id: string; google_event_id: string }>
  for (const event of (events ?? []) as AthlonxEvent[]) {
    const link = linkList.find((item) => item.source === event.source && item.event_id === event.id)
    await pushEvent(admin, config, connection, event, link?.google_event_id ?? null).catch(() => null)
  }

  // Punto de partida para leer cambios futuros (sin importar lo que AthlonX acaba de escribir).
  await syncFromGoogle(admin, config, userId).catch(() => 0)
  await watchCalendar(admin, config, connection)
}

export async function watchCalendar(admin: SupabaseClient, config: SyncConfig, connection: Connection) {
  if (!connection.calendar_id || !config.site_url) return
  const token = await accessTokenFor(admin, config, connection)
  if (connection.channel_id && connection.channel_resource_id) {
    await google(token, 'POST', '/channels/stop', { id: connection.channel_id, resourceId: connection.channel_resource_id }).catch(() => null)
  }
  const channelId = crypto.randomUUID()
  const channelToken = crypto.randomUUID()
  const result = await google(token, 'POST', `/calendars/${encodeURIComponent(connection.calendar_id)}/events/watch`, {
    id: channelId, type: 'web_hook', address: `${config.site_url.replace(/\/$/, '')}/api/google/webhook`, token: channelToken, params: { ttl: '604800' },
  })
  if (!result.ok) return
  const channel = result.json as { resourceId: string; expiration?: string }
  await admin.from('google_calendar_connections').update({
    channel_id: channelId, channel_resource_id: channel.resourceId, channel_token: channelToken,
    channel_expires_at: channel.expiration ? new Date(Number(channel.expiration)).toISOString() : null,
  }).eq('user_id', connection.user_id)
}

// Tarea programada: renueva los avisos que vencen pronto y recupera cambios por si se perdió alguno.
export async function runMaintenance(admin: SupabaseClient, config: SyncConfig) {
  const processed = await processQueue(admin, config, 80)
  const { data } = await admin.from('google_calendar_connections').select('*').eq('status', 'active')
  let renewed = 0
  let pulled = 0
  for (const connection of (data ?? []) as Connection[]) {
    const expires = connection.channel_expires_at ? new Date(connection.channel_expires_at).getTime() : 0
    if (expires - Date.now() < 2 * 24 * 3600 * 1000) {
      await watchCalendar(admin, config, connection).catch(() => null)
      renewed += 1
    }
    pulled += await syncFromGoogle(admin, config, connection.user_id).catch(() => 0)
  }
  return { processed, renewed, pulled }
}

export async function disconnect(admin: SupabaseClient, config: SyncConfig, userId: string) {
  const connection = await connectionFor(admin, userId)
  if (!connection) return
  try {
    const token = await accessTokenFor(admin, config, connection)
    if (connection.channel_id && connection.channel_resource_id) await google(token, 'POST', '/channels/stop', { id: connection.channel_id, resourceId: connection.channel_resource_id }).catch(() => null)
    if (connection.calendar_id) await google(token, 'DELETE', `/calendars/${encodeURIComponent(connection.calendar_id)}`).catch(() => null)
    await revokeToken(connection.refresh_token)
  } catch { /* Si Google ya no responde, igual se borra la conexión en AthlonX. */ }
  await admin.from('google_event_links').delete().eq('user_id', userId)
  await admin.from('google_calendar_connections').delete().eq('user_id', userId)
}

export async function connectionByChannel(admin: SupabaseClient, channelId: string, channelToken: string | null) {
  const { data } = await admin.from('google_calendar_connections').select('user_id, channel_token').eq('channel_id', channelId).maybeSingle()
  const row = data as { user_id: string; channel_token: string | null } | null
  if (!row || (row.channel_token && row.channel_token !== channelToken)) return null
  return row.user_id
}
