'use client'

import { Check, Info, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Badge, Button, Card, CardHeader, FieldLabel, Notice, PageHeader, Select, inputClass } from '../../../../Components/mi-equipo/ui'
import { hasPermission } from '../../../../lib/admin'
import { supabase } from '../../../../lib/supabase'

type Plan = { code: string; name: string; price: number; active: boolean; ends_at: string | null }
type Account = { account_type: 'persona' | 'equipo' | 'organizacion'; account_id: string; name: string; code: string; plans: Plan[] }
type ManualPayment = { paid_at: string; amount: number; plan_code: string; reference: string; account_type: string; name: string }

const typeNames = { persona: 'Persona', equipo: 'Equipo', organizacion: 'Organización' }
const day = (iso: string | null) => (iso ? new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Panama' }).format(new Date(iso)) : '—')

// Pagos manuales: PagueloFacil cobra con "Pagos Recurrentes" desde su panel (sin API), así que AthlonX no se entera.
// Al ver el cobro en PagueloFacil, se registra aquí con el código AX de la cuenta: el plan se activa o se renueva
// un mes, con las mismas fechas, avisos y correo que un pago automático.
export default function PagosPage() {
  const access = useAdminAccess()
  const allowed = hasPermission(access, 'ingresos')
  const [code, setCode] = useState('')
  const [account, setAccount] = useState<Account | null>(null)
  const [plan, setPlan] = useState('')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const [recent, setRecent] = useState<ManualPayment[]>([])
  const [yappy, setYappy] = useState<{ merchant_id: string; environment: string; secret_hint: string | null } | null>(null)
  const [merchantId, setMerchantId] = useState('')
  const [environment, setEnvironment] = useState('pruebas')
  const [secret, setSecret] = useState('')
  const [savingYappy, setSavingYappy] = useState(false)
  const [yappyMessage, setYappyMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const loadRecent = () => callPanel<ManualPayment[]>('platform_admin_manual_payments').then(setRecent).catch(() => undefined)
  useEffect(() => {
    if (!allowed) return
    void loadRecent()
    callPanel<{ merchant_id?: string; environment?: string; secret_hint?: string | null }>('platform_yappy_status')
      .then((status) => {
        if (status.merchant_id) {
          setYappy({ merchant_id: status.merchant_id, environment: status.environment ?? 'pruebas', secret_hint: status.secret_hint ?? null })
          setMerchantId(status.merchant_id)
          setEnvironment(status.environment ?? 'pruebas')
        }
      })
      .catch(() => undefined)
  }, [allowed])

  async function saveYappy() {
    setSavingYappy(true)
    setYappyMessage(null)
    try {
      if (!supabase) throw new Error('La conexión no está disponible.')
      const { data } = await supabase.auth.getSession()
      const response = await fetch('/api/panel/yappy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
        body: JSON.stringify({ merchantId, environment, secret }),
      })
      const result = (await response.json()) as { ok?: boolean; error?: string }
      if (!response.ok || !result.ok) throw new Error(result.error || 'No se pudo guardar.')
      setSecret('')
      setYappyMessage({ tone: 'success', text: 'Yappy de AthlonX guardado. Ya se pueden cobrar los planes.' })
      setYappy({ merchant_id: merchantId, environment, secret_hint: yappy?.secret_hint ?? null })
    } catch (err) {
      setYappyMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSavingYappy(false)
    }
  }

  if (!allowed)
    return (
      <Notice tone="warning" icon={Info}>
        No tienes permiso para registrar pagos.
      </Notice>
    )

  async function find() {
    setMessage(null)
    setAccount(null)
    setBusy(true)
    try {
      const found = await callPanel<Account>('platform_admin_find_account', { p_code: code })
      setAccount(found)
      const first = found.plans[0]
      setPlan(first?.code ?? '')
      setAmount(first ? Number(first.price).toFixed(2) : '')
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  async function register() {
    if (!account) return
    setBusy(true)
    setMessage(null)
    try {
      const result = await callPanel<{ reference: string; ends_at: string }>('platform_admin_register_payment', {
        p_code: account.code,
        p_plan: plan,
        p_amount: Number(amount),
        p_reference: reference,
      })
      setMessage({ tone: 'success', text: `Pago registrado. ${account.name} tiene el plan activo hasta el ${day(result.ends_at)}. Le enviamos el correo de confirmación.` })
      setAccount(null)
      setCode('')
      setReference('')
      void loadRecent()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const selected = account?.plans.find((p) => p.code === plan)
  return (
    <>
      <PageHeader title="Pagos" description="Registra aquí cada cobro que veas en el panel de PagueloFacil. El plan se activa o se renueva un mes." />
      {message && (
        <Notice tone={message.tone} icon={message.tone === 'success' ? Check : Info}>
          {message.text}
        </Notice>
      )}

      <Card className="space-y-4">
        <CardHeader id="yappy-athlonx" title="Yappy de AthlonX" subtitle={yappy ? `Configurado: comercio ${yappy.merchant_id} · ${yappy.environment === 'produccion' ? 'producción' : 'pruebas'}` : 'Sin configurar: los planes no se pueden cobrar con Yappy todavía.'} />
        {yappyMessage && <Notice tone={yappyMessage.tone} icon={yappyMessage.tone === 'success' ? Check : Info}>{yappyMessage.text}</Notice>}
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block">
            <FieldLabel>ID del comercio</FieldLabel>
            <input className={inputClass} value={merchantId} onChange={(e) => setMerchantId(e.target.value.trim())} placeholder="Como aparece en Yappy Comercial" />
          </label>
          <Select label="Ambiente" value={environment} onChange={setEnvironment} options={[{ value: 'pruebas', label: 'Pruebas' }, { value: 'produccion', label: 'Producción (dinero real)' }]} />
          <label className="block">
            <FieldLabel>Clave secreta{yappy?.secret_hint ? ` (termina en ${yappy.secret_hint})` : ''}</FieldLabel>
            <input type="password" autoComplete="off" className={inputClass} value={secret} onChange={(e) => setSecret(e.target.value)} placeholder={yappy ? 'Dejar vacío para no cambiarla' : 'Pégala aquí una vez'} />
          </label>
        </div>
        <div className="flex justify-end">
          <Button variant="primary" disabled={savingYappy || !merchantId || (!secret && !yappy)} onClick={() => void saveYappy()}>
            {savingYappy ? 'Verificando…' : 'Guardar Yappy'}
          </Button>
        </div>
      </Card>

      <Card className="space-y-4">
        <CardHeader id="buscar-cuenta" title="1. Buscar la cuenta" subtitle="Usa el código AthlonX que el cliente puso en la descripción del pago (AX-PER-…, AX-EQP-… o AX-ORG-…)." />
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            className={inputClass}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && code.trim() && void find()}
            placeholder="AX-EQP-C91BF"
            aria-label="Código AthlonX"
          />
          <Button variant="secondary" icon={Search} disabled={busy || code.trim().length < 4} onClick={() => void find()}>
            Buscar
          </Button>
        </div>
      </Card>

      {account && (
        <Card className="space-y-4">
          <CardHeader id="registrar-pago" title="2. Registrar el pago" subtitle={`${typeNames[account.account_type]} · ${account.name} · ${account.code}`} />
          {account.plans.length === 0 ? (
            <p className="text-sm text-[var(--ax-muted)]">Esta cuenta no tiene planes de pago disponibles.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              <Select
                label="Plan"
                value={plan}
                onChange={(value) => {
                  setPlan(value)
                  const p = account.plans.find((x) => x.code === value)
                  if (p) setAmount(Number(p.price).toFixed(2))
                }}
                options={account.plans.map((p) => ({ value: p.code, label: `${p.name} · US$ ${Number(p.price).toFixed(2)}${p.active ? '' : ' (inactivo)'}` }))}
              />
              <label className="block">
                <FieldLabel>Monto cobrado (US$)</FieldLabel>
                <input className={inputClass} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(',', '.'))} />
              </label>
              <label className="block">
                <FieldLabel>Referencia de PagueloFacil</FieldLabel>
                <input className={inputClass} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Código de la operación" />
              </label>
              <p className="text-[13px] text-[var(--ax-muted)] md:col-span-2">
                {selected?.ends_at && new Date(selected.ends_at) > new Date()
                  ? `Tiene este plan hasta el ${day(selected.ends_at)}: se le suma un mes desde esa fecha.`
                  : 'No tiene este plan activo: empieza hoy y vence en un mes.'}
              </p>
              <div className="flex justify-end">
                <Button variant="primary" icon={Check} disabled={busy || !plan || !reference.trim() || !(Number(amount) >= 1)} onClick={() => void register()}>
                  {busy ? 'Registrando…' : 'Registrar pago'}
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      <Card className="space-y-4">
        <CardHeader id="pagos-recientes" title="Pagos registrados" actions={<Badge>{recent.length}</Badge>} />
        {recent.length === 0 ? (
          <p className="text-sm text-[var(--ax-muted)]">Todavía no se ha registrado ningún pago a mano.</p>
        ) : (
          <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
            {recent.map((p) => (
              <li key={p.reference} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="min-w-0">
                  <strong className="block truncate text-[var(--ax-text)]">{p.name}</strong>
                  <span className="text-[13px] text-[var(--ax-muted)]">
                    {day(p.paid_at)} · Ref. {p.reference}
                  </span>
                </span>
                <span className="font-semibold tabular-nums">US$ {Number(p.amount).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
