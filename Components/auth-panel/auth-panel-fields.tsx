'use client'

import { Mail } from 'lucide-react'
import { EMAIL_MAX_LENGTH } from '../../lib/email'
import { FieldWithIcon } from './field-with-icon'
import { PasswordField } from './password-field'
import type { AuthVm } from './use-auth-panel'

// Campos de acceso: correo y contraseña. Se usan en todas las vistas.
export function AuthAccessFields({ vm }: { vm: AuthVm }) {
  const { view, isRegister, email, loading, showPassword, showConfirmation } = vm
  return (
    <>
      {view !== 'reset' && (
        <FieldWithIcon icon={<Mail size={17} />}>
          <input
            required
            name="email"
            type="email"
            maxLength={EMAIL_MAX_LENGTH}
            autoComplete="email"
            value={email}
            onChange={(event) => vm.setEmail(event.target.value)}
            className="h-11 w-full bg-transparent text-sm text-[var(--ax-text)] outline-none placeholder:text-[var(--ax-muted)]"
            placeholder="Correo electrónico"
          />
        </FieldWithIcon>
      )}
      {isRegister ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <PasswordField name="password" placeholder="Contraseña" visible={showPassword} onToggle={() => vm.setShowPassword((current) => !current)} />
          <PasswordField name="confirmation" placeholder="Confirmar contraseña" visible={showConfirmation} onToggle={() => vm.setShowConfirmation((current) => !current)} />
        </div>
      ) : (
        <>
          {view === 'reset' ? (
            <>
              <PasswordField name="password" placeholder="Nueva contraseña" visible={showPassword} onToggle={() => vm.setShowPassword((current) => !current)} />
              <PasswordField name="confirmation" placeholder="Confirmar nueva contraseña" visible={showConfirmation} onToggle={() => vm.setShowConfirmation((current) => !current)} />
            </>
          ) : view === 'login' ? (
            <PasswordField name="password" placeholder="Contraseña" visible={showPassword} onToggle={() => vm.setShowPassword((current) => !current)} />
          ) : null}
          {view === 'login' && (
            <div className="-mt-1 text-right">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  vm.setView('forgot')
                  vm.setMessage('')
                }}
                className="cursor-pointer text-[13px] font-semibold text-[var(--ax-accent-text)] underline-offset-4 transition hover:underline"
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}
          {view === 'login' && (
            // Al iniciar sesión (con Google o con correo) se aceptan los términos; en el registro lo cubre la casilla.
            <p className="text-center text-xs leading-5 text-[var(--ax-muted)]">
              Al continuar aceptas los{' '}
              <a href="/terminos" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--ax-text-secondary)] underline underline-offset-2 hover:text-[var(--ax-accent-text)]">
                Términos y condiciones
              </a>{' '}
              y la{' '}
              <a href="/privacidad" target="_blank" rel="noopener noreferrer" className="font-semibold text-[var(--ax-text-secondary)] underline underline-offset-2 hover:text-[var(--ax-accent-text)]">
                Política de privacidad
              </a>
              .
            </p>
          )}
        </>
      )}
    </>
  )
}

// Nombre de usuario: común a las tres cuentas.
export function AuthIdentityField() {
  return (
    <label className={labelClass}>
      Nombre de usuario
      <div className="relative mt-1.5">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center font-bold text-[var(--ax-accent-text)]">@</span>
        <input
          required
          name="publicUsername"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          onChange={(event) => {
            // Solo minúsculas, números, punto y guion bajo, como en Instagram.
            event.currentTarget.value = event.currentTarget.value.toLowerCase().replace(/[^a-z0-9._]/g, '')
          }}
          className={`${fieldClass} pl-8`}
          placeholder="nombre.de.usuario"
        />
      </div>
    </label>
  )
}

// Mismo lenguaje que el panel: selector segmentado, campos de 10 px y tokens --ax-*.
export const activeTabClass = 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)] shadow-[0_6px_18px_-10px_rgba(180,255,69,.7)]'
export const inactiveTabClass = 'text-[var(--ax-text-secondary)] hover:text-[var(--ax-text)]'
export const fieldClass =
  'h-11 w-full rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3 text-sm text-[var(--ax-text)] ' +
  'outline-none transition-colors duration-150 placeholder:text-[var(--ax-muted)] focus:border-[var(--ax-accent-text)]'
export const labelClass = 'block text-[13px] font-semibold text-[var(--ax-text-secondary)]'
