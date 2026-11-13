import { SupabaseClient } from '@supabase/supabase-js'
import { AthlonxEvent, Connection, SyncConfig } from './types'
import { processQueue, pushEvent } from './utils-2'
import { syncFromGoogle } from './sync-inbound'
import { TIME_ZONE, accessTokenFor, connectionFor, google, revokeToken } from './utils'

export async function setupConnection(
  admin: SupabaseClient,
  config: SyncConfig,
  userId: string,
  tokens: { accessToken: string; refreshToken: string | null; expiresIn: number; email: string | null }
) {
  const existing = await connectionFor(admin, userId)
  const refreshToken = tokens.refreshToken ?? existing?.refresh_token
  if (!refreshToken) throw new Error('Google no entregó el permiso permanente. Vuelve a intentar la conexión.')
  const base = {
    user_id: userId,
    google_email: tokens.email,
    refresh_token: refreshToken,
    access_token: tokens.accessToken,
    access_token_expires_at: new Date(Date.now() + tokens.expiresIn * 1000).toISOString(),
    status: 'active',
    last_error: null,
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
    id: channelId,
    type: 'web_hook',
    address: `${config.site_url.replace(/\/$/, '')}/api/google/webhook`,
    token: channelToken,
    params: { ttl: '604800' },
  })
  if (!result.ok) return
  const channel = result.json as { resourceId: string; expiration?: string }
  await admin
    .from('google_calendar_connections')
    .update({
      channel_id: channelId,
      channel_resource_id: channel.resourceId,
      channel_token: channelToken,
      channel_expires_at: channel.expiration ? new Date(Number(channel.expiration)).toISOString() : null,
    })
    .eq('user_id', connection.user_id)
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
    if (connection.channel_id && connection.channel_resource_id)
      await google(token, 'POST', '/channels/stop', { id: connection.channel_id, resourceId: connection.channel_resource_id }).catch(() => null)
    if (connection.calendar_id) await google(token, 'DELETE', `/calendars/${encodeURIComponent(connection.calendar_id)}`).catch(() => null)
    await revokeToken(connection.refresh_token)
  } catch {
    /* Si Google ya no responde, igual se borra la conexión en AthlonX. */
  }
  await admin.from('google_event_links').delete().eq('user_id', userId)
  await admin.from('google_calendar_connections').delete().eq('user_id', userId)
}
export async function connectionByChannel(admin: SupabaseClient, channelId: string, channelToken: string | null) {
  const { data } = await admin.from('google_calendar_connections').select('user_id, channel_token').eq('channel_id', channelId).maybeSingle()
  const row = data as { user_id: string; channel_token: string | null } | null
  if (!row || (row.channel_token && row.channel_token !== channelToken)) return null
  return row.user_id
}
