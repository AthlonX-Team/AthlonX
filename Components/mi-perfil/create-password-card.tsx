'use client'

import { Check, KeyRound } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { useState } from 'react'
import { reauthWithGoogle } from '../../lib/password-status'
import { supabase } from '../../lib/supabase'
import { Button, Notice as InlineNotice } from '../mi-equipo/ui'
import { StrengthMeter } from './password-strength'
import { Card, Field, Hint } from './ui'

// Cuenta que entra con Google y todavía no tiene contraseña: la crea sin pedir una "actual".
// Si el inicio de sesión no es reciente, primero confirma con Google (así una sesión abierta ajena no puede ponerle clave).
export function CreatePasswordCard({ recentSignIn, onCreated }: { recentSignIn: boolean; onCreated: () => void }) {
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<{ field: 'password' | 'repeat' | 'form'; text: string } | null>(null)
  const [done, setDone] = useState(false)

  async function create() {
    if (!supabase) return
    if (password.length < 6) return setError({ field: 'password', text: 'La contraseña debe tener al menos 6 caracteres.' })
    if (password !== repeat) return setError({ field: 'repeat', text: 'Las contraseñas no coinciden.' })
    setSaving(true)
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setSaving(false)
    if (updateError) return setError({ field: 'form', text: updateError.message })
    setPassword('')
    setRepeat('')
    setError(null)
    setDone(true)
    onCreated()
  }

  async function confirmWithGoogle() {
    setSaving(true)
    const message = await reauthWithGoogle('/mi-perfil?seccion=seguridad')
    if (message) {
      setSaving(false)
      setError({ field: 'form', text: message })
    }
  }

  const errorFor = (field: 'password' | 'repeat') => (error?.field === field ? error.text : undefined)

  return (
    <Card title="Crear contraseña" description="Entras con Google. Si creas una contraseña, también podrás entrar con tu correo y esa contraseña.">
      {done ? (
        <InlineNotice tone="success" icon={Check}>
          Contraseña creada. Ya puedes entrar con tu correo y esta contraseña, o seguir usando Google.
        </InlineNotice>
      ) : !recentSignIn ? (
        <div className="space-y-4">
          <Hint>Por seguridad, primero confirma que eres tú con tu cuenta de Google. Volverás aquí para crear la contraseña.</Hint>
          {error?.field === 'form' && (
            <p role="alert" className="text-[13px] font-medium text-[var(--ax-danger-text)]">
              {error.text}
            </p>
          )}
          <div className="flex justify-end">
            <Button variant="secondary" disabled={saving} onClick={() => void confirmWithGoogle()}>
              <FcGoogle size={18} aria-hidden="true" />
              Confirmar con Google
            </Button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void create()
          }}
          className="space-y-4"
        >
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
          <div className="flex justify-end">
            <Button type="submit" variant="primary" icon={KeyRound} disabled={saving || !password || !repeat}>
              {saving ? 'Guardando…' : 'Crear contraseña'}
            </Button>
          </div>
        </form>
      )}
    </Card>
  )
}
