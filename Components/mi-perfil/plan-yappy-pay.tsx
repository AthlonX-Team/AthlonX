'use client'

import { Check, Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Card, CardHeader, FieldLabel, Notice, inputClass } from '../mi-equipo/ui'
import { priceLabel } from './plan-labels'
import type { CatalogPlan } from '../../lib/account-plans'

type YappyButton = HTMLElement & { eventPayment: (params: { transactionId: string; token: string; documentName: string }) => void }
type Cdn = { cdn: string }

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

// Compra de un plan con Yappy (el dinero entra a AthlonX). Igual que las cuotas de equipo: el botón pide
// la orden al servidor al pulsarse y luego Yappy continúa el pago. El plan se activa cuando Yappy confirma.
export function PlanYappyPay({ plan, accountType, accountId, renewal }: { plan: CatalogPlan; accountType: string; accountId: string; renewal: boolean }) {
  const [phone, setPhone] = useState('')
  const [cdn, setCdn] = useState<string | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger' | 'neutral'; text: string } | null>(null)
  const holder = useRef<HTMLDivElement>(null)
  const phoneRef = useRef('')
  phoneRef.current = phone
  const validPhone = /^6\d{7}$/.test(phone)

  // Muestra el botón de Yappy cuando el número es válido, y pide el script del ambiente que corresponde.
  useEffect(() => {
    if (!validPhone || !holder.current) return
    const container = holder.current
    let cancelled = false
    void loadScript(cdn ?? 'https://bt-cdn.yappy.cloud/v1/cdn/web-component-btn-yappy.js').then(() => {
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
          const token = data.session?.access_token
          if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
          const response = await fetch('/api/pagos/yappy/crear', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ accountType, accountId, planCode: plan.code, phone: phoneRef.current }),
          })
          const result = (await response.json()) as { transactionId?: string; token?: string; documentName?: string; cdn?: string; error?: string }
          if (!response.ok || !result.transactionId || !result.token || !result.documentName) throw new Error(result.error || 'No se pudo iniciar el pago.')
          button.eventPayment({ transactionId: result.transactionId, token: result.token, documentName: result.documentName })
          setMessage({ tone: 'neutral', text: 'Abre tu app de Yappy y confirma el pago. Tienes 5 minutos.' })
        } catch (err) {
          setMessage({ tone: 'danger', text: (err as Error).message })
        }
      })
      button.addEventListener('eventSuccess', () => setMessage({ tone: 'success', text: 'Pago recibido. Tu plan se activa en unos segundos; recarga la página para verlo.' }))
      button.addEventListener('eventError', () => setMessage({ tone: 'danger', text: 'El pago no se completó. No se hizo ningún cobro; puedes intentarlo de nuevo.' }))
      container.appendChild(button)
    }).catch((err: Error) => setMessage({ tone: 'danger', text: err.message }))
    return () => {
      cancelled = true
    }
  }, [validPhone, cdn, accountType, accountId, plan.code])

  // El ambiente (producción o pruebas) lo decide el servidor; se consulta una vez al abrir la compra.
  useEffect(() => {
    void fetch('/api/pagos/yappy/config', { cache: 'no-store' })
      .then((response) => response.json() as Promise<Cdn & { error?: string }>)
      .then((data) => data.cdn && setCdn(data.cdn))
      .catch(() => undefined)
  }, [])

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader id="pagar-yappy" title={`${renewal ? 'Renovar' : 'Comprar'} ${plan.name} con Yappy`} subtitle={`${priceLabel(plan)} · Pago de un mes. No se renueva solo: te avisaremos antes de que venza.`} />
      <label className="block max-w-sm">
        <FieldLabel>Tu número de Yappy</FieldLabel>
        <input inputMode="numeric" autoComplete="tel-national" maxLength={8} placeholder="6000 0000" value={phone} onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 8))} className={inputClass} />
      </label>
      {validPhone && <div ref={holder} className="min-h-[48px]" />}
      {message && (
        <Notice tone={message.tone} icon={message.tone === 'success' ? Check : Info}>
          {message.text}
        </Notice>
      )}
    </Card>
  )
}
