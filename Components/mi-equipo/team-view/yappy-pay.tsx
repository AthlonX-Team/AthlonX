'use client'

import { Check, Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../ui'

type Quote = { due: boolean; month?: string; amount?: number; connected?: boolean; environment?: 'produccion' | 'pruebas' }
type YappyButton = HTMLElement & { eventPayment: (params: { transactionId: string; token: string; documentName: string }) => void; isButtonLoading?: boolean }

const cdn = {
  produccion: 'https://bt-cdn.yappy.cloud/v1/cdn/web-component-btn-yappy.js',
  pruebas: 'https://bt-cdn-uat.yappycloud.com/v1/cdn/web-component-btn-yappy.js',
}
const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve()
    const script = document.createElement('script')
    script.type = 'module'
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('No se pudo cargar el botón de Yappy.'))
    document.head.appendChild(script)
  })
}

// Pago de la cuota con el Botón de Pago Yappy del equipo. Aparece solo si el jugador debe y el equipo conectó Yappy.
// El dinero va directo al Yappy Comercial del equipo; la cuota se marca pagada cuando Yappy avisa al servidor.
export function YappyPay({ teamId, onPaid }: { teamId: string; onPaid?: () => void }) {
  const [quote, setQuote] = useState<Quote | null>(null)
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const [state, setState] = useState<'idle' | 'confirmando' | 'pagado'>('idle')
  const [message, setMessage] = useState<{ tone: 'success' | 'danger' | 'neutral'; text: string } | null>(null)
  const holder = useRef<HTMLDivElement>(null)
  const phoneRef = useRef('')
  phoneRef.current = phone
  const onPaidRef = useRef(onPaid)
  onPaidRef.current = onPaid

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      const [{ data }, { data: auth }] = await Promise.all([supabase.rpc('team_yappy_fee_quote', { p_team: teamId }), supabase.auth.getUser()])
      setQuote((data as Quote) ?? null)
      if (auth.user) {
        const { data: profile } = await supabase.from('profiles').select('phone').eq('id', auth.user.id).maybeSingle()
        const digits = String(profile?.phone ?? '').replace(/\D/g, '').slice(-8)
        if (/^6\d{7}$/.test(digits)) setPhone(digits)
      }
    })()
  }, [teamId])

  // Monta el botón oficial de Yappy y conecta sus eventos.
  useEffect(() => {
    if (!open || !quote?.environment || !holder.current) return
    const container = holder.current
    let cancelled = false
    void loadScript(cdn[quote.environment])
      .then(() => {
        if (cancelled) return
        container.innerHTML = ''
        const button = document.createElement('btn-yappy') as YappyButton
        button.setAttribute('theme', 'blue')
        button.setAttribute('rounded', 'true')
        button.addEventListener('eventClick', async () => {
          setMessage(null)
          if (!/^6\d{7}$/.test(phoneRef.current)) return setMessage({ tone: 'danger', text: 'Escribe tu número de Yappy: 8 dígitos, empieza con 6.' })
          try {
            if (!supabase) throw new Error('La conexión no está disponible.')
            const { data } = await supabase.auth.getSession()
            const response = await fetch('/api/equipos/yappy/pagar', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session?.access_token ?? ''}` },
              body: JSON.stringify({ teamId, phone: phoneRef.current }),
            })
            const result = (await response.json()) as { error?: string; orderId?: string; transactionId?: string; token?: string; documentName?: string }
            if (!response.ok || !result.transactionId || !result.token || !result.documentName) throw new Error(result.error || 'No se pudo iniciar el pago.')
            button.eventPayment({ transactionId: result.transactionId, token: result.token, documentName: result.documentName })
            setMessage({ tone: 'neutral', text: 'Abre tu app de Yappy y confirma el pago. Tienes 5 minutos.' })
          } catch (err) {
            setMessage({ tone: 'danger', text: (err as Error).message })
          }
        })
        button.addEventListener('eventSuccess', () => {
          setState('confirmando')
          setMessage({ tone: 'success', text: 'Pago realizado. Estamos marcando tu cuota como pagada…' })
        })
        button.addEventListener('eventError', () => setMessage({ tone: 'danger', text: 'El pago no se completó. No se hizo ningún cobro; puedes intentarlo de nuevo.' }))
        container.appendChild(button)
      })
      .catch((err: Error) => setMessage({ tone: 'danger', text: err.message }))
    return () => {
      cancelled = true
    }
  }, [open, quote?.environment, teamId])

  // Tras el pago, espera el aviso de Yappy (hasta un minuto) para mostrar la cuota pagada.
  useEffect(() => {
    if (state !== 'confirmando' || !quote?.month) return
    let tries = 0
    const timer = window.setInterval(async () => {
      tries += 1
      if (!supabase) return
      const { data } = await supabase.from('team_yappy_orders').select('status').eq('team_id', teamId).eq('month', quote.month).eq('status', 'pagado').limit(1)
      if (data?.length) {
        window.clearInterval(timer)
        setState('pagado')
        onPaidRef.current?.()
        setMessage({ tone: 'success', text: 'Cuota pagada. Te enviamos el comprobante por correo.' })
      } else if (tries >= 20) {
        window.clearInterval(timer)
        setMessage({ tone: 'neutral', text: 'Yappy aún no confirma el pago. Se marcará solo en unos minutos; recarga la página para verlo.' })
      }
    }, 3000)
    return () => window.clearInterval(timer)
  }, [state, quote?.month, teamId])

  if (!quote?.due || !quote.connected || !quote.month || !quote.amount) return null
  const [year, monthNumber] = quote.month.split('-').map(Number)
  const period = `${months[monthNumber - 1]} de ${year}`

  if (state === 'pagado')
    return (
      <Notice tone="success" icon={Check}>
        Cuota de {period} pagada.
      </Notice>
    )
  return (
    <div className="space-y-3">
      {!open ? (
        <Button variant="primary" className="w-full" onClick={() => setOpen(true)}>
          Pagar {months[monthNumber - 1]} con Yappy · US$ {Number(quote.amount).toFixed(2)}
        </Button>
      ) : (
        <div className="space-y-3 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
          <p className="text-sm text-[var(--ax-text)]">
            Cuota de <strong>{period}</strong> · US$ {Number(quote.amount).toFixed(2)}. El pago va directo a tu equipo.
          </p>
          <label className="block">
            <FieldLabel>Tu número de Yappy</FieldLabel>
            <input
              inputMode="numeric"
              autoComplete="tel-national"
              maxLength={8}
              placeholder="6000 0000"
              value={phone}
              onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 8))}
              className={inputClass}
            />
          </label>
          <div ref={holder} className="min-h-[48px]" />
          {quote.environment === 'pruebas' && <p className="text-xs text-[var(--ax-muted)]">Ambiente de pruebas de Yappy: no se mueve dinero real.</p>}
        </div>
      )}
      {message && (
        <Notice tone={message.tone} icon={message.tone === 'success' ? Check : Info}>
          {message.text}
        </Notice>
      )}
    </div>
  )
}
