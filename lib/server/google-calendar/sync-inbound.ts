import { SupabaseClient } from '@supabase/supabase-js'
import { AthlonxEvent, Connection, GoogleEvent, SyncConfig } from './types'
import { accessTokenFor, connectionFor, fingerprint, fromGoogle, google } from './utils';
import { pushEvent } from './utils-2';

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
      if (result.status === 410) {
        syncToken = null
        pageToken = undefined
        continue
      }
      if (!result.ok) throw new Error(`Google respondió ${result.status} al leer cambios.`)
      const page = result.json as { items?: GoogleEvent[]; nextPageToken?: string; nextSyncToken?: string }
      for (const item of page.items ?? []) {
        if (item.recurringEventId) continue // Excepciones de una sola fecha: no se aplican en AthlonX.
        changes += await applyGoogleChange(admin, config, connection, item)
      }
      pageToken = page.nextPageToken
      nextSyncToken = page.nextSyncToken
    } while (pageToken)
    await admin
      .from('google_calendar_connections')
      .update({ sync_token: nextSyncToken ?? syncToken, last_synced_at: new Date().toISOString(), sync_lock_at: null })
      .eq('user_id', userId)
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
    await admin.rpc('google_import_event', {
      p_user: connection.user_id,
      p_google_id: item.id,
      p_title: data.title,
      p_description: data.description,
      p_location: data.location,
      p_starts: data.startsAt,
      p_ends: data.endsAt,
      p_all_day: data.allDay,
      p_repeat: data.repeat,
      p_repeat_until: data.repeatUntil,
      p_hash: fingerprint(item),
    })
    return 1
  }
  if (link.kind === 'ignored' || !link.source || !link.event_id) return 0
  if (!cancelled && link.pushed_hash === fingerprint(item)) return 0 // Lo escribió AthlonX: no es un cambio de la persona.

  const data = cancelled ? null : fromGoogle(item)
  const { data: outcome } = await admin.rpc('google_apply_change', {
    p_user: connection.user_id,
    p_source: link.source,
    p_event: link.event_id,
    p_delete: cancelled,
    p_title: data?.title ?? null,
    p_description: data?.description ?? null,
    p_location: data?.location ?? null,
    p_starts: data?.startsAt ?? null,
    p_ends: data?.endsAt ?? null,
    p_all_day: data?.allDay ?? null,
    p_repeat: data?.repeat ?? null,
    p_repeat_until: data?.repeatUntil ?? null,
    p_hash: cancelled ? null : fingerprint(item),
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
