'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { AccountType, AuthView, Discipline, RegisterStep } from './types'
import { STEP_MS } from './utils'

// Estado del panel de acceso: vista, paso del registro, campos de la cuenta y mensajes.
export function useAuthState(initialMode: AuthView) {
  const [view, setView] = useState<AuthView>(initialMode)
  const [registerStep, setRegisterStep] = useState<RegisterStep>('type')
  const [stepLeaving, setStepLeaving] = useState(false)
  const [stepDirection, setStepDirection] = useState<'forward' | 'back'>('forward')
  const [email, setEmail] = useState('')
  // Registro: aceptación obligatoria de Términos y Política de privacidad.
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [accountType, setAccountType] = useState<AccountType>('persona')
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [disciplineError, setDisciplineError] = useState('')
  const [organizationDisciplines, setOrganizationDisciplines] = useState<string[]>([])
  const [organizationCountry, setOrganizationCountry] = useState('Panamá')
  const [organizationCity, setOrganizationCity] = useState('')
  const [organizationType, setOrganizationType] = useState('organizacion_deportiva')
  const [teamDiscipline, setTeamDiscipline] = useState('')
  const [teamCountry, setTeamCountry] = useState('Panamá')
  const [teamCity, setTeamCity] = useState('')
  const isRegister = view === 'register'
  const showTypeStep = isRegister && registerStep === 'type'

  useEffect(() => {
    async function loadDisciplines() {
      if (!supabase) return
      const { data, error } = await supabase.from('disciplines').select('id, name, code').eq('is_active', true).order('name')
      setDisciplines(data ?? [])
      if (error) setDisciplineError('No se pudieron cargar las disciplinas disponibles.')
      else if (!data?.length) setDisciplineError('No hay disciplinas activas disponibles. Ejecuta la migración de acceso público en Supabase.')
      else setDisciplineError('')
    }
    void loadDisciplines()
  }, [])

  // Cambia la vista cuando el modal recibe otra petición (por ejemplo, un enlace de restablecimiento).
  useEffect(() => {
    setView(initialMode)
    setRegisterStep('type')
    setStepLeaving(false)
    setMessage('')
  }, [initialMode])

  // Cambio de paso con salida animada: el paso actual se retira y luego entra el siguiente.
  function changeRegisterStep(next: RegisterStep, type?: AccountType) {
    if (stepLeaving) return
    setStepDirection(next === 'form' ? 'forward' : 'back')
    setStepLeaving(true)
    setMessage('')
    window.setTimeout(() => {
      if (type) setAccountType(type)
      setRegisterStep(next)
      setStepLeaving(false)
    }, STEP_MS)
  }

  return {
    view,
    setView,
    registerStep,
    setRegisterStep,
    stepLeaving,
    setStepLeaving,
    stepDirection,
    email,
    setEmail,
    acceptedTerms,
    setAcceptedTerms,
    showPassword,
    setShowPassword,
    showConfirmation,
    setShowConfirmation,
    message,
    setMessage,
    loading,
    setLoading,
    accountType,
    disciplines,
    disciplineError,
    organizationDisciplines,
    setOrganizationDisciplines,
    organizationCountry,
    setOrganizationCountry,
    organizationCity,
    setOrganizationCity,
    organizationType,
    setOrganizationType,
    teamDiscipline,
    setTeamDiscipline,
    teamCountry,
    setTeamCountry,
    teamCity,
    setTeamCity,
    isRegister,
    showTypeStep,
    changeRegisterStep,
  }
}

export type AuthState = ReturnType<typeof useAuthState>
