'use client'

import { useEffect, useState } from 'react'
import { BellRing, CheckCircle2, Info, Mail, Smartphone } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { PiMicrosoftOutlookLogo } from 'react-icons/pi'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { loadAccountPlan, planFlag } from '../../lib/account-plans'
import { Badge, Button, Notice } from '../mi-equipo/ui'
import { Card, CardRow, Hint, InlineConfirm, RowList, SaveStatus, Segmented, SettingRow, useSaveStatus } from './ui'
import { ReminderEditor } from '../calendario/reminder-editor'
import { reminderEventTypes } from '../../lib/reminders'

type Channel = 'app' | 'app_email'

const channelOptions: Array<{ value: Channel; label: string; icon: typeof Smartphone }> = [
  { value: 'app', label: 'Solo en la app', icon: Smartphone },
  { value: 'app_email', label: 'App y correo', icon: Mail },
]

type GoogleStatus = { connected: boolean; email?: string | null; status?: string; last_error?: string | null; last_synced_at?: string | null }

const googleMessages: Record<string, { tone: 'success' | 'neutral' | 'danger'; text: string }> = {
  conectado: { tone: 'success', text: 'Google Calendar quedó conectado. Tus eventos aparecen en el calendario «AthlonX» de tu Google.' },
  cancelado: { tone: 'neutral', text: 'Cancelaste la conexión con Google Calendar.' },
}

async function sessionToken() {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } }
  return data.session?.access_token ?? null
}

// Mi perfil · Conexiones: calendarios externos (Google y Outlook) y cómo le llegan los avisos.
// Persona: la sincronización depende de su plan Pro (calendario_pro). Equipo y organización: de la función 'sincronizacion' de su plan.
export function ConnectionsSection({ accountType = 'persona', accountId }: { accountType?: 'persona' | 'equipo' | 'organizacion'; accountId?: string }) {
  const [channel, setChannel] = useState<Channel>('app')
  const [syncAllowed, setSyncAllowed] = useState<boolean | null>(null)
  const [google, setGoogle] = useState<GoogleStatus>({ connected: false })
  const [googleBusy, setGoogleBusy] = useState(false)
  const [googleNotice, setGoogleNotice] = useState<{ tone: 'success' | 'neutral' | 'danger'; text: string } | null>(null)
  const [confirmDisconnect, setConfirmDisconnect] = useState(false)
  const status = useSaveStatus()
  const [reminderDefaults, setReminderDefaults] = useState<Record<string, number[]>>({})
  const [unlimitedReminders, setUnlimitedReminders] = useState(false)

  async function loadGoogle() {
    const { data } = (await supabase?.rpc('google_calendar_status')) ?? { data: null }
    if (data) setGoogle(data as GoogleStatus)
  }

  // Mensaje al volver de Google (?google=conectado | cancelado | error&motivo=…).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const result = params.get('google')
    if (!result) return
    setGoogleNotice(googleMessages[result] ?? { tone: 'danger', text: `No se pudo conectar Google Calendar. ${params.get('motivo') ?? ''}`.trim() })
    params.delete('google')
    params.delete('motivo')
    window.history.replaceState(null, '', `${window.location.pathname}${params.size ? `?${params}` : ''}`)
  }, [])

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

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const [{ data: prefs }, plan] = await Promise.all([
        supabase.from('account_preferences').select('notification_channel, reminder_defaults').eq('user_id', data.user.id).maybeSingle(),
        loadAccountPlan(accountType, accountId ?? data.user.id).catch(() => null),
      ])
      if (!active) return
      if (prefs?.notification_channel === 'app_email') setChannel('app_email')
      setReminderDefaults((prefs?.reminder_defaults ?? {}) as Record<string, number[]>)
      setUnlimitedReminders(plan !== null && (plan as { personal_activity_monthly_limit?: number | null }).personal_activity_monthly_limit === null)
      setSyncAllowed(planFlag(plan, accountType === 'persona' ? 'calendario_pro' : 'sincronizacion'))
      await loadGoogle()
    }
    void load()
    return () => { active = false }
  }, [accountType, accountId])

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

  return (
    <CardRow>
      <Card title="Calendarios" description={accountType === 'persona' ? 'Conecta tu calendario para ver tus actividades de AthlonX junto a las tuyas.' : 'Conecta un calendario para publicar ahí los eventos de esta cuenta.'}>
        {googleNotice && <div className="mb-3"><Notice tone={googleNotice.tone} icon={googleNotice.tone === 'success' ? CheckCircle2 : Info}>{googleNotice.text}</Notice></div>}
        <RowList>
          <div className="py-3.5">
            <div className="flex flex-wrap items-center gap-3.5">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[22px]"><FcGoogle /></span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ax-text)]">
                  Google Calendar
                  {google.connected ? <Badge tone={google.status === 'error' ? 'warning' : 'success'}>{google.status === 'error' ? 'Revisar conexión' : 'Conectado'}</Badge> : <Badge>No conectado</Badge>}
                </p>
                <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--ax-muted)]">
                  {google.connected
                    ? google.status === 'error' ? (google.last_error ?? 'La conexión con Google tiene un problema.') : `Conectado como ${google.email ?? 'tu cuenta de Google'}. Los cambios se sincronizan en los dos sentidos.`
                    : 'Tus actividades y eventos en un calendario «AthlonX» dentro de tu Google, en los dos sentidos.'}
                </p>
              </div>
              {google.connected
                ? <div className="flex flex-wrap gap-2">
                    {google.status === 'error' && <Button variant="primary" disabled={googleBusy} onClick={() => void connectGoogle()}>Volver a conectar</Button>}
                    <Button variant="secondary" disabled={googleBusy} onClick={() => setConfirmDisconnect(true)}>Desconectar</Button>
                  </div>
                : syncAllowed === false
                  ? <Link href={accountType === 'persona' ? '/planes#personas' : accountType === 'equipo' ? '/planes#equipos' : '/planes#organizaciones'} className="text-[13px] font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">Disponible en Pro</Link>
                  : <Button variant="primary" disabled={googleBusy || syncAllowed === null} onClick={() => void connectGoogle()}>{googleBusy ? 'Abriendo Google…' : 'Conectar'}</Button>}
            </div>
            {confirmDisconnect && (
              <InlineConfirm
                title="¿Desconectar Google Calendar?"
                description="Se borra el calendario «AthlonX» de tu Google y AthlonX deja de sincronizar. Tus eventos en AthlonX no se tocan."
                confirmLabel="Desconectar"
                danger
                busy={googleBusy}
                onConfirm={() => void disconnectGoogle()}
                onCancel={() => setConfirmDisconnect(false)}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3.5 py-3.5">
            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[22px] text-[#0a64d8]"><PiMicrosoftOutlookLogo /></span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ax-text)]">Outlook<Badge>No conectado</Badge></p>
              <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--ax-muted)]">Tus actividades y eventos de equipo en tu calendario de Outlook.</p>
            </div>
            <Button variant="secondary" disabled>Próximamente</Button>
          </div>
        </RowList>
        <Hint>AthlonX solo usa el calendario «AthlonX» que crea en tu Google; tus otros calendarios no se tocan. Lo que crees en ese calendario entra a AthlonX como «Otro», dentro del límite de tu plan.</Hint>
      </Card>

      <Card title="Avisos" description="Elige por dónde te llegan los avisos de tus calendarios, convocatorias y equipos." action={<SaveStatus state={status.state} />}>
        <RowList>
          <SettingRow
            title="Recibir avisos"
            description={channel === 'app' ? 'Solo dentro de AthlonX (campana de notificaciones).' : 'Dentro de AthlonX y una copia a tu correo.'}
            right={<Segmented<Channel> label="Canal de avisos" options={channelOptions} value={channel} onChange={(value) => void changeChannel(value)} />}
          />
        </RowList>
        <Hint icon={BellRing}>Los avisos dentro de la app siempre están activos. El correo se envía a tu correo de acceso, no depende de conectar Google.</Hint>
      </Card>

      <Card title="Recordatorios por defecto" description="Así se llenan los recordatorios de tus eventos nuevos. Puedes cambiarlos en cada evento. Cada tipo puede tener el suyo; si no, se usa el general." action={<SaveStatus state={status.state} />}>
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--ax-text)]">General</p>
            <ReminderEditor rules={reminderDefaults.general ?? []} onChange={(codes) => void saveReminderDefaults('general', codes)} limit={unlimitedReminders ? null : 1} limitNote={unlimitedReminders ? undefined : 'Plan Libre: 1 recordatorio por evento.'} />
          </div>
          {reminderEventTypes.map((type) => (
            <div key={type.value}>
              <p className="mb-2 text-sm font-semibold text-[var(--ax-text)]">{type.label}</p>
              <ReminderEditor rules={reminderDefaults[type.value] ?? []} onChange={(codes) => void saveReminderDefaults(type.value, codes)} limit={unlimitedReminders ? null : 1} />
            </div>
          ))}
        </div>
      </Card>
    </CardRow>
  )
}
