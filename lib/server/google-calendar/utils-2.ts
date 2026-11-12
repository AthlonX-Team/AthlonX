import { SupabaseClient } from '@supabase/supabase-js';
import { AthlonxEvent, Connection, GoogleEvent, SyncConfig } from './types';
import { accessTokenFor, connectionFor, fingerprint, fromGoogle, google, googleBodyFor } from './utils';

export async function pushEvent(admin: SupabaseClient, config: SyncConfig, connection: Connection, event: AthlonxEvent, existingGoogleId: string | null) {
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
export async function deleteGoogleEvent(admin: SupabaseClient, config: SyncConfig, connection: Connection, googleEventId: string) {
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
export async function applyGoogleChange(admin: SupabaseClient, config: SyncConfig, connection: Connection, item: GoogleEvent) {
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
