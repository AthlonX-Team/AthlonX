'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'

type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED'

export default function PaymentResultPage() {
  const [status, setStatus] = useState<PaymentStatus | null>(null)
  const [message, setMessage] = useState('Confirmando pago...')
  const reference = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('order')

  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    async function check() {
      if (!reference || !supabase) {
        setMessage('No se encontró la orden de pago.')
        return
      }
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (!token) {
        setMessage('Inicia sesión nuevamente para consultar el resultado.')
        return
      }
      const response = await fetch(`/api/pagos/estado?order=${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${token}` } })
      const result = (await response.json()) as { status?: PaymentStatus; failure_reason?: string | null; error?: string }
      if (!active) return
      if (!response.ok || !result.status) {
        setMessage(result.error || 'No se pudo consultar el pago.')
        return
      }
      setStatus(result.status)
      if (result.status === 'PAID') setMessage('Pago aprobado. Tu plan ya está activo.')
      else if (result.status === 'FAILED') setMessage(result.failure_reason || 'El pago fue rechazado.')
      else if (result.status === 'EXPIRED') setMessage('El enlace de pago expiró.')
      else if (attempts < 15) {
        attempts += 1
        timer = setTimeout(() => void check(), 2000)
      } else {
        setMessage('El pago sigue confirmándose. Revisa tu suscripción en unos minutos.')
      }
    }

    void check()
    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [reference])

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center px-6 py-16 text-[var(--ax-text)]">
      <section className="w-full rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-8">
        <p className="font-display text-4xl uppercase text-[var(--ax-accent-text)]">Resultado del pago</p>
        <p className="mt-4 text-sm text-[var(--ax-muted)]">{message}</p>
        {status === 'PAID' && <a className="mt-6 inline-flex rounded-[10px] bg-[var(--ax-accent)] px-5 py-3 font-semibold text-[var(--ax-on-accent)]" href="/mi-perfil">Ir a Mi perfil</a>}
      </section>
    </main>
  )
}
