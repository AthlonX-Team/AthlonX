'use client'

import { ChevronLeft } from 'lucide-react'
import { ACCOUNT_LABEL } from './utils'
import { activeTabClass, inactiveTabClass } from './auth-panel-fields'
import type { useAuthPanel } from './use-auth-panel'

type AuthVm = ReturnType<typeof useAuthPanel>

// Pestañas de acceso: iniciar sesión o registrarse.
export function AuthTabs({ vm }: { vm: AuthVm }) {
  const { view, loading } = vm
  return (
    <nav aria-label="Acceso a AthlonX" className="grid grid-cols-2 gap-1 rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-1">
      <button
        type="button"
        disabled={loading}
        aria-pressed={view === 'login'}
        onClick={() => {
          vm.setView('login')
          vm.setMessage('')
        }}
        className={`h-9 cursor-pointer rounded-lg px-2 text-sm font-semibold transition-colors duration-150 ${view === 'login' ? activeTabClass : inactiveTabClass}`}
      >
        Iniciar sesión
      </button>
      <button
        type="button"
        disabled={loading}
        aria-pressed={view === 'register'}
        onClick={() => {
          vm.setView('register')
          vm.setRegisterStep('type')
          vm.setStepLeaving(false)
          vm.setMessage('')
        }}
        className={`h-9 cursor-pointer rounded-lg px-2 text-sm font-semibold transition-colors duration-150 ${view === 'register' ? activeTabClass : inactiveTabClass}`}
      >
        Registrarse
      </button>
    </nav>
  )
}

// Progreso del registro: paso 1 (tipo de cuenta) o paso 2 (formulario), con barra y botón para volver.
export function AuthStepProgress({ vm }: { vm: AuthVm }) {
  const { registerStep, accountType, loading, stepLeaving } = vm
  return (
    <div className="mt-6 space-y-3">
      <div className="flex min-h-8 items-center justify-between gap-3">
        {registerStep === 'form' ? (
          <button
            type="button"
            disabled={loading || stepLeaving}
            onClick={() => vm.changeRegisterStep('type')}
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-[var(--ax-text-secondary)] transition hover:text-[var(--ax-text)]"
          >
            <ChevronLeft size={16} aria-hidden="true" />
            Cambiar tipo
          </button>
        ) : (
          <span />
        )}
        <span className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">
          Paso {registerStep === 'type' ? 1 : 2} de 2 · {registerStep === 'type' ? 'Tipo de cuenta' : ACCOUNT_LABEL[accountType]}
        </span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-[var(--ax-line)]" aria-hidden="true">
        <div className={`h-full rounded-full bg-[var(--ax-accent)] transition-[width] duration-500 ease-out ${registerStep === 'type' ? 'w-1/2' : 'w-full'}`} />
      </div>
    </div>
  )
}
