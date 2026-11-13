import { SupabaseClient } from '@supabase/supabase-js'
import { AthlonxEvent, Connection, GoogleEvent, SyncConfig } from './types'
import { accessTokenFor, connectionFor, fingerprint, fromGoogle, google, googleBodyFor } from './utils'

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
  await admin
    .from('google_event_links')
    .upsert(
      { user_id: connection.user_id, source: event.source, event_id: event.id, google_event_id: saved.id, kind: 'linked', pushed_hash: fingerprint(saved), updated_at: new Date().toISOString() },
      { onConflict: 'user_id,google_event_id' }
    )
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
      await admin
        .from('google_sync_queue')
        .update({ last_error: error instanceof Error ? error.message : 'error' })
        .eq('id', job.id)
      continue
    }
  }
  const ids = list.map((job) => job.id)
  if (ids.length) await admin.from('google_sync_queue').update({ processed_at: new Date().toISOString() }).in('id', ids)
  return ids.length
}

// ---------- Google → AthlonX ----------

// Lee lo que cambió en el calendario "AthlonX" de Google desde la última vez y lo aplica en AthlonX.
