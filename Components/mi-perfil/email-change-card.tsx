'use client'

import { Mail } from 'lucide-react';
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Button } from '../mi-equipo/ui';
import { Card, Field, Hint, LockedField } from './ui';

export function EmailChangeCard({ email }: { email: string }) {
  const [newEmail, setNewEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function requestChange(target = newEmail) {
    if (!supabase) return
    const next = target.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next)) return setError('Escribe un correo válido.')
    if (next === email.toLowerCase()) return setError('Ese ya es tu correo actual.')
    setSaving(true)
    const { error: updateError } = await supabase.auth.updateUser({ email: next }, { emailRedirectTo: `${window.location.origin}/mi-perfil?seccion=seguridad` })
    setSaving(false)
    if (updateError) return setError(updateError.message)
    setError('')
    setSentTo(next)
    setNewEmail('')
  }

  return (
    <Card title="Cambiar correo electrónico" description="Te enviaremos un enlace de confirmación al nuevo correo. Tu correo no cambia hasta que lo confirmes.">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void requestChange()
        }}
        className="space-y-4"
      >
        <LockedField label="Correo actual" value={email} />
        <Field
          label="Nuevo correo electrónico"
          type="email"
          value={newEmail}
          onChange={(value) => {
            setNewEmail(value)
            setError('')
          }}
          autoComplete="email"
          placeholder="nuevo@correo.com"
          error={error || undefined}
        />
        {sentTo ? (
          <div role="status" className="space-y-3 rounded-[10px] bg-[var(--ax-accent-soft)] p-3">
            <div className="flex items-start gap-2.5">
              <Mail size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ax-accent-text)]" />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-[var(--ax-accent-text)] [overflow-wrap:anywhere]">Enlace enviado a {sentTo}</p>
                <p className="mt-0.5 text-[13px] text-[var(--ax-text-secondary)]">Revisa tu bandeja y la carpeta de spam. Tu correo cambia cuando abras el enlace.</p>
              </div>
            </div>
            <Button size="sm" icon={Mail} disabled={saving} onClick={() => void requestChange(sentTo)}>
              {saving ? 'Enviando…' : 'Reenviar enlace'}
            </Button>
          </div>
        ) : (
          <Hint icon={Mail}>Si no lo confirmas, sigues usando tu correo actual.</Hint>
        )}
        <div className="flex justify-end">
          <Button type="submit" icon={Mail} disabled={saving || !newEmail.trim()}>
            {saving && !sentTo ? 'Enviando…' : 'Enviar enlace de confirmación'}
          </Button>
        </div>
      </form>
    </Card>
  )
}
