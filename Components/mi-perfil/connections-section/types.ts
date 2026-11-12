'use client'

export type Channel = 'app' | 'app_email'
export type GoogleStatus = { connected: boolean; email?: string | null; status?: string; last_error?: string | null; last_synced_at?: string | null }
