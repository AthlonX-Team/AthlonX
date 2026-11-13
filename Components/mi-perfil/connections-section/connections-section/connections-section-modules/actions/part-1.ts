'use client'

import { supabase } from '../../../../../../lib/supabase';
import { Channel, GoogleStatus } from '../../../utils';
import { sessionToken } from '../../../utils';
import type { useConnectionssectionState } from '../hooks/use-connections-section-state';

export function createConnectionssectionPart1(ctx: ReturnType<typeof useConnectionssectionState>) {
  const { channel, setChannel, google, setGoogle, setGoogleBusy, setGoogleNotice, setConfirmDisconnect, status, reminderDefaults, setReminderDefaults } = ctx

  async function loadGoogle() {
      const { data } = (await supabase?.rpc('google_calendar_status')) ?? { data: null }
      if (data) setGoogle(data as GoogleStatus)
    }
  async function connectGoogle() {
      setGoogleBusy(true)
      setGoogleNotice(null)
      try {
        const token = await sessionToken()
        const response = await fetch('/api/google/connect', { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} })
        const body = await response.json().catch(() => ({})) as { url?: string; error?: string }
        if (!response.ok || !body.url) throw new Error(body.error || 'No se pudo iniciar la conexión.')
        window.location.href = body.url
      } catch (error) {
        setGoogleBusy(false)
        setGoogleNotice({ tone: 'danger', text: error instanceof Error ? error.message : 'No se pudo iniciar la conexión.' })
      }
    }
  async function disconnectGoogle() {
      setGoogleBusy(true)
      const token = await sessionToken()
      const response = await fetch('/api/google/disconnect', { method: 'POST', headers: token ? { Authorization: `Bearer ${token}` } : {} })
      setGoogleBusy(false)
      setConfirmDisconnect(false)
      if (!response.ok) return setGoogleNotice({ tone: 'danger', text: 'No se pudo desconectar Google Calendar. Inténtalo de nuevo.' })
      setGoogleNotice({ tone: 'neutral', text: 'Google Calendar quedó desconectado y se borró el calendario «AthlonX» de tu Google.' })
      await loadGoogle()
    }
  // Valores por defecto de recordatorios: se aplican a los eventos nuevos y la persona los cambia en cada evento.
    async function saveReminderDefaults(key: string, codes: number[]) {
      const next = { ...reminderDefaults, [key]: codes }
      setReminderDefaults(next)
      await status.run(async () => {
        if (!supabase) return 'Supabase no está configurado.'
        const { data } = await supabase.auth.getUser()
        if (!data.user) return 'Inicia sesión para guardar tus preferencias.'
        const { error } = await supabase.from('account_preferences').upsert({ user_id: data.user.id, reminder_defaults: next, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        return error?.message ?? ''
      })
    }
  async function changeChannel(next: Channel) {
      const previous = channel
      setChannel(next)
      const failure = await status.run(async () => {
        if (!supabase) return 'Supabase no está configurado.'
        const { data } = await supabase.auth.getUser()
        if (!data.user) return 'Inicia sesión para guardar tus preferencias.'
        const { error } = await supabase.from('account_preferences').upsert({ user_id: data.user.id, notification_channel: next, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
        return error?.message ?? ''
      })
      if (failure) setChannel(previous)
    }

  return {
    loadGoogle,
    connectGoogle,
    disconnectGoogle,
    saveReminderDefaults,
    changeChannel,
  }
}
