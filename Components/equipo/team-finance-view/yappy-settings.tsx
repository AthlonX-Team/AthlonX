'use client'

import { Check, Info, Lock, ShieldCheck, Unplug } from 'lucide-react'
import { useEffect, useState } from 'react'
import { loadAccountPlan } from '../../../lib/account-plans'
import { supabase } from '../../../lib/supabase'
import { Badge, Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, Segment, SkeletonRows, inputClass } from '../../mi-equipo/ui'
import { YappySteps } from './yappy-steps'

type Status = { connected: boolean; can_manage: boolean; merchant_id?: string; secret_hint?: string; environment?: 'produccion' | 'pruebas'; verified_at?: string }

async function callApi(method: 'POST' | 'DELETE', body: Record<string, unknown>) {
  if (!supabase) throw new Error('La conexión no está disponible.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
  const response = await fetch('/api/equipos/yappy', { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) })
  const result = (await response.json().catch(() => ({}))) as { error?: string }
  if (!response.ok) throw new Error(result.error || 'No se pudo completar la acción.')
}

// Finanzas → Cobros con Yappy: el equipo conecta su Yappy Comercial para que los jugadores le paguen directo.
export function YappySettings({ teamId }: { teamId: string }) {
  const [status, setStatus] = useState<Status | null>(null)
  const [allowed, setAllowed] = useState<boolean | null>(null)
  const [editing, setEditing] = useState(false)
  const [merchantId, setMerchantId] = useState('')
  const [secretKey, setSecretKey] = useState('')
  const [environment, setEnvironment] = useState<'produccion' | 'pruebas'>('produccion')
  const [saving, setSaving] = useState(false)
  const [confirmOff, setConfirmOff] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  async function load() {
    if (!supabase) return
    const [{ data, error }, plan] = await Promise.all([supabase.rpc('team_yappy_status', { p_team: teamId }), loadAccountPlan('equipo', teamId).catch(() => null)])
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setStatus(data as Status)
    setAllowed(plan?.feature_flags?.cobros_yappy === true)
  }
  useEffect(() => {
    void load()
    // Recarga solo al cambiar de equipo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId])

  async function save() {
    setSaving(true)
    setMessage(null)
    try {
      await callApi('POST', { teamId, merchantId, secretKey, environment })
      setSecretKey('')
      setEditing(false)
      setMessage({ tone: 'success', text: 'Yappy quedó conectado. Yappy validó tu comercio.' })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  async function disconnect() {
    setSaving(true)
    setMessage(null)
    try {
      await callApi('DELETE', { teamId })
      setConfirmOff(false)
      setMessage({ tone: 'success', text: 'Yappy quedó desconectado. Tus jugadores ya no verán el botón de pago.' })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  if (!status || allowed === null) return <Card><SkeletonRows count={3} /></Card>

  const showForm = status.can_manage && allowed && (!status.connected || editing)
  return (
    <div className="space-y-5">
      <Card labelledBy="yappy-titulo" className="space-y-5">
        <CardHeader
          id="yappy-titulo"
          title="Cobros con Yappy"
          subtitle="Tus jugadores pagan la mensualidad con Yappy desde AthlonX y el dinero llega directo a tu Yappy Comercial. AthlonX no recibe ni retiene el dinero."
          actions={status.connected ? <Badge tone="success">Conectado</Badge> : <Badge tone="neutral">Sin conectar</Badge>}
        />
        {message && (
          <Notice tone={message.tone} icon={message.tone === 'success' ? Check : Info}>
            {message.text}
          </Notice>
        )}
        {!allowed && (
          <Notice tone="neutral" icon={Lock} action={<ButtonLink href="/mi-perfil?seccion=cuenta&mejorar=1" size="sm" variant="secondary">Mejorar plan</ButtonLink>}>
            Los cobros con Yappy están disponibles desde Equipo Pro.
          </Notice>
        )}
        {status.connected && !editing && (
          <dl className="grid gap-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[var(--ax-muted)]">ID de comercio</dt>
              <dd className="mt-1 break-all font-semibold text-[var(--ax-text)]">{status.merchant_id}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--ax-muted)]">Clave secreta</dt>
              <dd className="mt-1 font-semibold text-[var(--ax-text)]">•••• {status.secret_hint}</dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--ax-muted)]">Ambiente</dt>
              <dd className="mt-1 font-semibold text-[var(--ax-text)]">{status.environment === 'pruebas' ? 'Pruebas' : 'Producción'}</dd>
            </div>
          </dl>
        )}
        {status.connected && !editing && status.can_manage && (
          confirmOff ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[var(--ax-surface-raised)] p-4 text-sm text-[var(--ax-text)]">
              <span>Tus jugadores dejarán de ver el botón de pago. Podrás conectarlo de nuevo cuando quieras.</span>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setConfirmOff(false)}>Cancelar</Button>
                <Button size="sm" variant="primary" disabled={saving} onClick={() => void disconnect()}>Desconectar</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="secondary" icon={Unplug} onClick={() => setConfirmOff(true)}>Desconectar</Button>
              <Button variant="primary" onClick={() => setEditing(true)}>Reemplazar credenciales</Button>
            </div>
          )
        )}
        {!status.can_manage && (
          <Notice tone="neutral" icon={Info}>Solo el dueño o un directivo del equipo puede conectar Yappy.</Notice>
        )}
      </Card>

      {showForm && (
        <Card labelledBy="yappy-conectar" className="space-y-5">
          <CardHeader id="yappy-conectar" title={status.connected ? 'Reemplazar credenciales' : 'Conectar tu Yappy Comercial'} subtitle="Necesitas una cuenta de Yappy Comercial. Sigue estos pasos una sola vez." />
          <YappySteps />
          <form
            onSubmit={(event) => {
              event.preventDefault()
              void save()
            }}
            className="space-y-4 border-t border-[var(--ax-line)] pt-5"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block min-w-0">
                <FieldLabel>ID de comercio</FieldLabel>
                <input value={merchantId} onChange={(event) => setMerchantId(event.target.value)} maxLength={100} autoComplete="off" spellCheck={false} className={inputClass} />
              </label>
              <label className="block min-w-0">
                <FieldLabel>Clave secreta</FieldLabel>
                <input type="password" value={secretKey} onChange={(event) => setSecretKey(event.target.value)} maxLength={500} autoComplete="off" spellCheck={false} className={inputClass} />
              </label>
            </div>
            <div className="space-y-2">
              <FieldLabel>Ambiente</FieldLabel>
              <div className="flex flex-wrap gap-2">
                <Segment active={environment === 'produccion'} label="Producción" onClick={() => setEnvironment('produccion')} />
                <Segment active={environment === 'pruebas'} label="Pruebas" onClick={() => setEnvironment('pruebas')} />
              </div>
              <p className="text-xs text-[var(--ax-muted)]">Usa “Pruebas” solo si Yappy te dio credenciales del ambiente de pruebas.</p>
            </div>
            <Notice tone="neutral" icon={ShieldCheck}>
              La clave secreta se guarda cifrada y nadie puede volver a verla, ni siquiera en AthlonX. Antes de guardarla, verificamos tus datos con Yappy.
            </Notice>
            <div className="flex flex-wrap justify-end gap-2">
              {status.connected && <Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>}
              <Button type="submit" variant="primary" disabled={saving || !merchantId.trim() || !secretKey.trim()}>
                {saving ? 'Verificando con Yappy…' : 'Verificar y conectar'}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  )
}
