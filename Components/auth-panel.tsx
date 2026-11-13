'use client'

import { ChevronLeft, LoaderCircle } from 'lucide-react'
import { AccountTypeStep } from './auth-panel/account-type-step'
import { FormSection } from './auth-panel/form-section'
import { GoogleButton } from './auth-panel/google-button'
import { AccountType, AuthView } from './auth-panel/types'
import { STEP_STYLES } from './auth-panel/utils'
import { AuthAccessFields } from './auth-panel/auth-panel-fields'
import { OrganizationFields, PersonFields, TeamFields } from './auth-panel/auth-panel-forms'
import { authCopy } from './auth-panel/auth-copy'
import { useAuthPanel } from './auth-panel/use-auth-panel'
import { AuthStepProgress, AuthTabs } from './auth-panel/auth-panel-chrome'

export default function AuthPanel({ initialMode = 'login' }: { initialMode?: AuthView }) {
  const vm = useAuthPanel(initialMode)
  const { view, isRegister, showTypeStep, stepLeaving, stepDirection, accountType, loading, message } = vm
  const { headline, description } = authCopy({ view, showTypeStep, isRegister, accountType })

  return (
    <div className={[
      'ax-tokens ax-auth flex max-h-[min(860px,calc(100dvh-2rem))] min-h-0 w-full flex-col overflow-hidden rounded-[20px] border border-[var(--ax-line)]',
      'bg-[var(--ax-surface)]/95 text-[var(--ax-text)] shadow-[var(--ax-shadow-pop)] backdrop-blur-xl',
    ].join(' ')}>
      <style>{STEP_STYLES}</style>
      <div className="shrink-0 border-b border-[var(--ax-line)] px-4 pb-4 pt-5 sm:px-7">
        <div className="mb-5 flex items-center pr-12">
          <img src="/MarcaAthlonX/Wordmark.svg" alt="AthlonX" width={128} height={19} className="h-[19px] w-auto" />
        </div>
        {(view === 'login' || view === 'register') && <AuthTabs vm={vm} />}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-6 sm:px-7 sm:pb-8 sm:pt-7">
        {/* Iniciar sesión va directo al formulario, sin título ni descripción. */}
        {view !== 'login' && (
          <div className="max-w-xl">
            <h2 className="font-display text-[40px] uppercase leading-none tracking-[.01em] text-[var(--ax-text)] sm:text-[48px]">{headline}</h2>
            <p className="mt-2 max-w-lg text-sm leading-6 text-[var(--ax-muted)]">{description}</p>
          </div>
        )}

        {isRegister && <AuthStepProgress vm={vm} />}

        {/* El contenido del paso sale hacia el lado contrario y el siguiente entra por el otro. */}
        <div
          className={[
            'transition duration-200 ease-in-out',
            stepLeaving ? `opacity-0 ${stepDirection === 'forward' ? '-translate-x-6' : 'translate-x-6'}` : 'translate-x-0 opacity-100',
            view === 'login' ? '' : 'mt-6',
          ].join(' ')}
        >
          {showTypeStep ? (
            <AccountTypeStep direction={stepDirection} disabled={stepLeaving} onSelect={(type: AccountType) => vm.changeRegisterStep('form', type)} />
          ) : (
            <form onSubmit={vm.handleSubmit}>
              <div
                key={`${view}-${accountType}`}
                className={`space-y-5 ${stepDirection === 'back' && isRegister ? 'athlonx-step-back' : 'athlonx-step'}`}
              >
                {/* Google: solo para cuentas de persona. Si el correo no tiene cuenta, se crea una cuenta de persona sin rol. */}
                {((isRegister && accountType === 'persona') || view === 'login') && (
                  <GoogleButton disabled={loading} label={isRegister ? 'Registrarme con Google' : 'Continuar con Google'} onClick={() => void vm.continueWithGoogle()} />
                )}

                {isRegister && accountType === 'persona' && <PersonFields />}
                {isRegister && accountType === 'equipo' && <TeamFields vm={vm} />}
                {isRegister && accountType === 'organizacion' && <OrganizationFields vm={vm} />}

                {isRegister ? (
                  <FormSection>
                    <AuthAccessFields vm={vm} />
                  </FormSection>
                ) : (
                  <AuthAccessFields vm={vm} />
                )}

                {isRegister && (
                  <label className={[
                    'flex cursor-pointer items-start gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]',
                    'px-3.5 py-3 text-[13px] leading-5 text-[var(--ax-text-secondary)]',
                  ].join(' ')}>
                    <input
                      type="checkbox"
                      required
                      checked={vm.acceptedTerms}
                      onChange={(event) => {
                        vm.setAcceptedTerms(event.target.checked)
                        vm.setMessage('')
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[var(--ax-accent)]"
                    />
                    <span>
                      Acepto los{' '}
                      <a href="/terminos" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
                        Términos y condiciones
                      </a>{' '}
                      y la{' '}
                      <a href="/privacidad" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
                        Política de privacidad
                      </a>{' '}
                      de AthlonX.
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  aria-busy={loading}
                  className={[
                    'inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[var(--ax-accent)] px-4',
                    'text-[15px] font-semibold text-[var(--ax-on-accent)] transition hover:brightness-105',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ax-accent)] active:scale-[.99] disabled:cursor-wait disabled:opacity-60',
                  ].join(' ')}
                >
                  {loading && <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />}
                  {loading
                    ? isRegister
                      ? 'Creando cuenta'
                      : 'Procesando'
                    : view === 'forgot'
                      ? 'Enviar enlace'
                      : view === 'reset'
                        ? 'Guardar contraseña'
                        : isRegister
                          ? 'Crear cuenta'
                          : 'Entrar a mi cuenta'}
                </button>
                {(view === 'forgot' || view === 'reset') && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      vm.setView('login')
                      vm.setMessage('')
                    }}
                    className="mx-auto flex cursor-pointer items-center gap-1 text-sm font-semibold text-[var(--ax-text-secondary)] transition hover:text-[var(--ax-text)]"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    Volver a iniciar sesión
                  </button>
                )}
              </div>
            </form>
          )}
        </div>

        {message && (
          <p role="status" aria-live="polite" className="mt-4 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] px-3.5 py-3 text-sm leading-5 text-[var(--ax-text)]">
            {message}
          </p>
        )}
      </div>
    </div>
  )
}
