'use client'

import { Check, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { usePasswordStatus } from '../../lib/password-status'
import { supabase } from '../../lib/supabase'
import { Button, Notice as InlineNotice } from '../mi-equipo/ui'
import { Card, CardRow, Field, Hint, LockedField } from './ui'
import { EmailChangeCard } from './email-change-card'
import { CreatePasswordCard } from './create-password-card'
import { StrengthMeter } from './password-strength'

// Seguridad de cualquier cuenta (Persona, Equipo u Organización).
// Si la cuenta no tiene contraseña (entra con Google), la tarjeta pasa a "Crear contraseña" sin pedir la actual.
export function SecurityCards({ email }: { email: string }) {
  const [refresh, setRefresh] = useState(0)
  const status = usePasswordStatus(refresh)
  return (
    <CardRow>
      {status.hasPassword === false && <CreatePasswordCard recentSignIn={status.recentSignIn} onCreated={() => setRefresh((value) => value + 1)} />}
      {status.hasPassword === true && <PasswordCard email={email} />}
      <EmailChangeCard email={email} />
    </CardRow>
  )
}

function PasswordCard({ email }: { email: string }) {
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState<{ field: 'current' | 'password' | 'repeat' | 'form'; text: string } | null>(null)

  async function changePassword() {
    if (!supabase) return
    setMessage('')
    if (!current) return setError({ field: 'current', text: 'Escribe tu contraseña actual.' })
    if (password.length < 6) return setError({ field: 'password', text: 'La contraseña debe tener al menos 6 caracteres.' })
    if (password !== repeat) return setError({ field: 'repeat', text: 'Las contraseñas no coinciden.' })
    if (!email) return setError({ field: 'form', text: 'No pudimos confirmar tu correo. Vuelve a iniciar sesión.' })
    setSaving(true)
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password: current })
    if (authError) {
      setSaving(false)
      return setError({ field: 'current', text: 'La contraseña actual no es correcta.' })
    }
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (updateError) return setError({ field: 'form', text: updateError.message })
    setCurrent('')
    setPassword('')
    setRepeat('')
    setError(null)
    setMessage('Contraseña actualizada.')
    window.setTimeout(() => setMessage(''), 3000)
  }

  const errorFor = (field: 'current' | 'password' | 'repeat') => (error?.field === field ? error.text : undefined)

  return (
    <Card title="Cambiar contraseña" description="Usa al menos 6 caracteres. Tu contraseña nunca se muestra completa.">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void changePassword()
        }}
        className="space-y-4"
      >
        <Field
          label="Contraseña actual"
          type="password"
          value={current}
          onChange={(value) => {
            setCurrent(value)
            setError(null)
          }}
          autoComplete="current-password"
          error={errorFor('current')}
        />
        <Field
          label="Nueva contraseña"
          type="password"
          value={password}
          onChange={(value) => {
            setPassword(value)
            setError(null)
          }}
          autoComplete="new-password"
          error={errorFor('password')}
        />
        <Field
          label="Confirmar contraseña"
          type="password"
          value={repeat}
          onChange={(value) => {
            setRepeat(value)
            setError(null)
          }}
          autoComplete="new-password"
          error={errorFor('repeat')}
        />
        <StrengthMeter password={password} />
        {error?.field === 'form' && (
          <p role="alert" className="text-[13px] font-medium text-[var(--ax-danger-text)]">
            {error.text}
          </p>
        )}
        {message && (
          <InlineNotice tone="success" icon={Check}>
            {message}
          </InlineNotice>
        )}
        <div className="flex justify-end">
          <Button type="submit" variant="primary" icon={Lock} disabled={saving || !current || !password || !repeat}>
            {saving ? 'Guardando…' : 'Actualizar contraseña'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

