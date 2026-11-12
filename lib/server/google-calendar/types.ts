export type SyncConfig = { client_id: string | null; client_secret: string | null; sync_secret: string | null; site_url: string | null; api_key?: string | null; geonames_username?: string | null }
export type Connection = {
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
export type AthlonxEvent = {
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
export type GoogleEvent = {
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
