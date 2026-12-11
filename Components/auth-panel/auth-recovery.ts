'use client'

import { supabase } from '../../lib/supabase'
import type { AuthState } from './use-auth-state'

// Restablecer la contraseña: enviar el enlace al correo y guardar la nueva contraseña del enlace.
export function createAuthRecovery(s: AuthState) {
  // Envía el enlace de restablecimiento al correo escrito en el inicio de sesión.
  async function sendResetLink() {
    if (!supabase) return
    const address = s.email.trim()
    if (!address) {
      s.setMessage('Escribe el correo de tu cuenta.')
      return
    }
    s.setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/` })
      if (error) {
        s.setMessage(error.message)
        return
      }
      s.setMessage(
        `Te enviaremos un correo a ${address} con el enlace para restablecer tu contraseña. ` +
        `El enlace es de un solo uso: si ya lo usaste o venció, pide uno nuevo. Revisa también tu carpeta de spam.`
      )
    } catch (error) {
      s.setMessage(error instanceof Error ? error.message : 'No se pudo enviar el correo.')
    } finally {
      s.setLoading(false)
    }
  }

  // Guarda la nueva contraseña del enlace y pide iniciar sesión de nuevo.
  async function saveNewPassword(form: HTMLFormElement) {
    if (!supabase) return
    const password = (form.elements.namedItem('password') as HTMLInputElement).value
    const confirmation = (form.elements.namedItem('confirmation') as HTMLInputElement).value
    if (password.length < 6) {
      s.setMessage('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (password !== confirmation) {
      s.setMessage('Las contraseñas no coinciden.')
      return
    }
    s.setLoading(true)
    try {
      const { data: userData } = await supabase.auth.getUser()
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        s.setMessage(error.message)
        return
      }
      window.localStorage.removeItem('athlonx-recovery-pending')
      await supabase.auth.signOut()
      window.history.replaceState(null, '', window.location.pathname)
      s.setEmail(userData.user?.email ?? '')
      s.setView('login')
      s.setMessage('Tu contraseña fue actualizada. Inicia sesión con tu nueva contraseña.')
    } catch (error) {
      s.setMessage(error instanceof Error ? error.message : 'No se pudo actualizar la contraseña.')
    } finally {
      s.setLoading(false)
    }
  }

  return { sendResetLink, saveNewPassword }
}
