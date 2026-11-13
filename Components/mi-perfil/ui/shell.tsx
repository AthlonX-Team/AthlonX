'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertTriangle, Check, Info } from 'lucide-react'
import { useRegisterSettingsNav } from '../../settings-nav'
import { Button, Notice as InlineNotice, Segment, cx } from '../../mi-equipo/ui'
import { Notice, SectionItem } from './types'

export function Shell({
  navTitle,
  sections,
  activeSection,
  onSection,
  hero,
  children,
  notice,
  editing = false,
  unsaved = false,
  saving = false,
  saveError = '',
  onSave,
  onDiscard,
}: {
  navTitle: string
  sections: SectionItem[]
  activeSection: string
  onSection: (id: string) => void
  hero: ReactNode
  children: ReactNode
  notice?: Notice | null
  editing?: boolean
  unsaved?: boolean
  saving?: boolean
  saveError?: string
  onSave?: () => Promise<string>
  onDiscard?: () => void
}) {
  const router = useRouter()
  const [pendingHref, setPendingHref] = useState<string | null>(null)
  const [leaveError, setLeaveError] = useState('')
  const [leaving, setLeaving] = useState(false)

  // "Volver al panel" de la barra lateral: se registra una sola vez y lee el estado actual desde la ref,
  // porque registrar una función nueva en cada render volvería a actualizar la barra sin fin.
  const unsavedRef = useRef(unsaved)
  unsavedRef.current = unsaved
  const goBack = useCallback(() => {
    if (unsavedRef.current) {
      setLeaveError('')
      setPendingHref('/busqueda')
      return
    }
    router.push('/busqueda')
  }, [router])

  useRegisterSettingsNav(sections, activeSection, onSection, navTitle, goBack)

  useEffect(() => {
    if (!unsaved) setPendingHref(null)
    if (!unsaved) return
    function warnBeforeClose(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeClose)
    return () => window.removeEventListener('beforeunload', warnBeforeClose)
  }, [unsaved])

  async function saveAndLeave() {
    if (!onSave || !pendingHref) return
    setLeaving(true)
    const failure = await onSave()
    setLeaving(false)
    if (failure) return setLeaveError(failure)
    const href = pendingHref
    setPendingHref(null)
    router.push(href)
  }

  function discardAndLeave() {
    const href = pendingHref
    onDiscard?.()
    setPendingHref(null)
    if (href) router.push(href)
  }

  const pendingLabel = pendingHref === '/busqueda' ? 'volver al panel' : 'salir de Mi perfil'

  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        {hero}
        <nav aria-label="Secciones de Mi perfil" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-8 sm:px-8 lg:hidden">
          {sections.map((item) => (
            <Segment key={item.id} active={item.id === activeSection} label={item.label} onClick={() => onSection(item.id)} />
          ))}
        </nav>
        {notice && (
          <InlineNotice tone={notice.type === 'error' ? 'danger' : 'success'} icon={notice.type === 'error' ? AlertTriangle : Check}>
            {notice.text}
          </InlineNotice>
        )}
        {children}
        {editing &&
          (pendingHref ? (
            <div
              role="alertdialog"
              aria-labelledby="leave-title"
              className={'ax-drop-in sticky bottom-4 z-30 space-y-3 rounded-[14px] bg-[var(--ax-surface-raised)] ' +
                '[background-image:linear-gradient(var(--ax-warning-soft),var(--ax-warning-soft))] p-3.5 shadow-[var(--ax-shadow-pop)] sm:p-4'}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={18} aria-hidden="true" className="mt-px shrink-0 text-[var(--ax-warning-text)]" />
                <div className="min-w-0">
                  <p id="leave-title" className="text-sm font-semibold text-[var(--ax-warning-text)]">
                    Guarda o descarta antes de salir
                  </p>
                  <p className="mt-0.5 text-[13px] leading-5 text-[var(--ax-text-secondary)]">Ibas a {pendingLabel}. Tus cambios siguen sin guardar.</p>
                  {leaveError && (
                    <p role="alert" className="mt-1 text-[13px] font-medium text-[var(--ax-danger-text)]">
                      {leaveError}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost" onClick={() => setPendingHref(null)} disabled={leaving}>
                  Seguir editando
                </Button>
                <Button onClick={discardAndLeave} disabled={leaving}>
                  Descartar
                </Button>
                <Button variant="primary" icon={Check} onClick={() => void saveAndLeave()} disabled={leaving}>
                  {leaving ? 'Guardando…' : 'Guardar y salir'}
                </Button>
              </div>
            </div>
          ) : (
            <div
              role="region"
              aria-label="Cambios sin guardar"
              className={'ax-drop-in sticky bottom-4 z-30 flex flex-col gap-3 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface-raised)] p-3 ' +
                'shadow-[var(--ax-shadow-pop)] sm:flex-row sm:items-center sm:justify-between sm:pl-4'}
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <Info size={18} aria-hidden="true" className="mt-px shrink-0 text-[var(--ax-accent-text)]" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--ax-text)]">{unsaved ? 'Tienes cambios sin guardar' : 'Estás editando tu perfil'}</p>
                  <p className={cx('text-[13px]', saveError ? 'font-medium text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]')}>
                    {saveError || (unsaved ? 'Se aplican a tu perfil al guardar.' : 'Haz cambios en las secciones que se pueden editar.')}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                <Button variant="ghost" onClick={onDiscard} disabled={saving}>
                  {unsaved ? 'Descartar' : 'Cancelar'}
                </Button>
                <Button variant="primary" icon={Check} onClick={() => void onSave?.()} disabled={saving || !unsaved}>
                  {saving ? 'Guardando…' : 'Guardar cambios'}
                </Button>
              </div>
            </div>
          ))}
      </div>
    </main>
  )
}

// Cabecera del perfil: avatar (redondo para personas), nombre, tipo de cuenta, código y Editar.
// "Ver perfil público" está en el menú de cuenta de la barra superior.
