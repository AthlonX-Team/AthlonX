'use client'

import { FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'
import { createAuthRecovery } from './auth-recovery'
import { routeAfterAuth } from './auth-after-login'
import { validateAuthForm, normalizeUsername } from './auth-validate'
import type { AuthState } from './use-auth-state'
import { ACCOUNT_LABEL } from './utils'

// Acciones del panel: entrar con Google, iniciar sesión o registrarse, y restablecer la contraseña.
export function useAuthActions(s: AuthState) {
  const router = useRouter()
  const { sendResetLink, saveNewPassword } = createAuthRecovery(s)

  async function continueWithGoogle() {
    if (!supabase) return s.setMessage('Falta configurar Supabase en el archivo .env.local.')
    s.setLoading(true)
    s.setMessage('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/busqueda?acceso=google`, queryParams: { prompt: 'select_account' } },
    })
    if (error) {
      s.setMessage(error.message.toLowerCase().includes('provider is not enabled') ? 'El acceso con Google todavía no está activado.' : error.message)
      s.setLoading(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) {
      s.setMessage('Falta configurar Supabase en el archivo .env.local.')
      return
    }
    const {
      view,
      isRegister,
      email,
      accountType,
      organizationType,
      organizationCountry,
      organizationCity,
      organizationDisciplines,
      teamCountry,
      teamCity,
      teamDiscipline,
      acceptedTerms,
      setMessage,
      setLoading,
    } = s
    const form = event.currentTarget
    if (view === 'forgot') {
      await sendResetLink()
      return
    }
    if (view === 'reset') {
      await saveNewPassword(form)
      return
    }
    const firstName = (form.elements.namedItem('firstName') as HTMLInputElement | null)?.value.trim() ?? ''
    const lastName = (form.elements.namedItem('lastName') as HTMLInputElement | null)?.value.trim() ?? ''
    const password = (form.elements.namedItem('password') as HTMLInputElement).value
    const confirmation = (form.elements.namedItem('confirmation') as HTMLInputElement | null)?.value
    const publicUsername = (form.elements.namedItem('publicUsername') as HTMLInputElement | null)?.value ?? ''
    const organizationName = (form.elements.namedItem('organizationName') as HTMLInputElement | null)?.value.trim() ?? ''
    const teamName = (form.elements.namedItem('teamName') as HTMLInputElement | null)?.value.trim() ?? ''
    const problem = validateAuthForm({
      isRegister,
      acceptedTerms,
      password,
      confirmation,
      accountType,
      firstName,
      lastName,
      organizationName,
      organizationDisciplines,
      teamName,
      teamDiscipline,
      teamCity,
      publicUsername,
    })
    if (problem) {
      setMessage(problem)
      return
    }
    const normalizedUsername = normalizeUsername(publicUsername)
    setLoading(true)
    try {
      const result = isRegister
        ? await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                full_name: accountType === 'organizacion' ? organizationName : accountType === 'equipo' ? teamName : `${firstName} ${lastName}`,
                first_name: accountType === 'persona' ? firstName : null,
                last_name: accountType === 'persona' ? lastName : null,
                birth_date: null,
                public_username: normalizedUsername,
                terms_accepted_at: new Date().toISOString(),
                roles: accountType === 'persona' ? [] : ['directivo'],
                account_type: accountType,
                organization_name: organizationName,
                organization_type: organizationType,
                organization_country: organizationCountry,
                organization_city: organizationCity,
                organization_disciplines: organizationDisciplines,
                team_name: teamName,
                team_country: teamCountry,
                team_city: teamCity,
                team_discipline: teamDiscipline,
              },
            },
          })
        : await supabase.auth.signInWithPassword({ email, password })

      if (result.error) {
        const errorMessage = result.error.message.toLowerCase()
        setMessage(
          errorMessage.includes('database error saving new user')
            ? 'Supabase rechazó el registro. Revisa que hayas ejecutado las migraciones de registro en el SQL Editor y vuelve a intentarlo.'
            : errorMessage.includes('already registered')
              ? 'Este correo ya está registrado. Cambia a Iniciar sesión para entrar a tu cuenta.'
              : result.error.message
        )
        return
      }

      if (isRegister && !result.data.session) {
        setMessage(`Cuenta de ${ACCOUNT_LABEL[accountType]} creada. Revisa tu correo para confirmar el acceso.`)
        return
      }

      setMessage(isRegister ? 'Cuenta creada correctamente.' : 'Sesión iniciada correctamente.')
      const sessionAccountType = isRegister ? accountType : result.data.user?.user_metadata?.account_type
      if (result.data.user) {
        await supabase.rpc('ensure_my_public_identity')
        // Si la cuenta estaba programada para eliminarse, iniciar sesión dentro de los 15 días la recupera.
        await supabase.rpc('cancel_account_deletion')
        const { error: organizationError } = await supabase.rpc('ensure_my_organization')
        if (organizationError && sessionAccountType === 'organizacion') {
          setMessage(`No se pudo preparar la cuenta de organización: ${organizationError.message}`)
          return
        }
      }
      await routeAfterAuth(result.data.user, isRegister, router)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No se pudo completar la operación.')
    } finally {
      setLoading(false)
    }
  }

  return { continueWithGoogle, handleSubmit, sendResetLink, saveNewPassword }
}
