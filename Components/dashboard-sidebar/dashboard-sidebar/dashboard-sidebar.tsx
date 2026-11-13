'use client'

import { ArrowLeft, Circle, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { usePendingLoadCount } from '../../../lib/pending-load'
import { useThemeMode } from '../../../lib/theme'
import { settingsSectionIcons, useSettingsNavConfig } from '../../settings-nav'
import { calendarNotice, visibleNavigation } from '../utils'
import { pickBaseNavigation, updatesItem } from './dashboard-navigation'
import { sidebarTokens } from './sidebar-tokens'
import { useAccountNavigation } from './use-account-navigation'
import { useNavigationCache } from './use-navigation-cache'
import { useSidebarIndicator } from './use-sidebar-indicator'
export function DashboardSidebar() {
  const pendingLoad = usePendingLoadCount()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const account = useAccountNavigation()
  const { navReady, accountType, activeContextId, contexts, isPlatformAdmin, personRoles, isTrainer, isStaff } = account
  const activeContext = contexts.find((context) => context.id === activeContextId)
  const isPersonaAccount = navReady && accountType !== 'equipo' && accountType !== 'organizacion'
  const baseNavigation = pickBaseNavigation({ navReady, accountType, activeContext, isTrainer, isStaff, personRoles })
  const navigation = isPlatformAdmin ? [...baseNavigation, updatesItem] : baseNavigation
  const cachedNavigation = useNavigationCache({ navReady, navigation, isPersonaAccount, personRoles, isPlatformAdmin })
  const pendingNavigation = navReady ? navigation : cachedNavigation?.length ? cachedNavigation : null
  const shownNavigation = pendingNavigation ? visibleNavigation(pendingNavigation) : null
  const navSignature = (shownNavigation ?? []).map((item) => item.href ?? item.label).join('|')
  const activeHref =
    (shownNavigation ?? []).find(
      (item) => item.href && !item.href.includes('#') && (pathname === item.href.split('#')[0] || item.match?.some((path) => pathname === path || pathname?.startsWith(`${path}/`)))
    )?.href ?? ''
  const settingsNav = useSettingsNavConfig()
  const [themeMode] = useThemeMode()
  const light = themeMode === 'light'
  const { asideSurface, muted, idleItem, pronto } = sidebarTokens(light)
  const settingsSections = settingsNav?.sections ?? null
  const activeKey = settingsSections ? `section:${settingsNav?.activeSection ?? ''}` : activeHref
  const { navRef, itemRefs, indicator } = useSidebarIndicator({ activeKey, navSignature, open })

  // En móvil el botón, el velo y el menú van por encima de la cabecera (relative z-50), que ocupa todo el ancho.
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menú"
        className={[
          'fixed left-4 top-4 z-[60] flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#29485d]',
          'bg-[#081522]/95 text-white shadow-lg backdrop-blur print:hidden lg:hidden',
        ].join(' ')}
      >
        <Menu size={22} />
      </button>
      {open && <button type="button" onClick={close} aria-label="Cerrar menú" className="fixed inset-0 z-[60] cursor-pointer bg-[#020b12]/60 backdrop-blur-[2px] print:hidden lg:hidden" />}
      <aside
        className={[
          'fixed inset-y-0 left-0 z-[70] flex w-64 flex-col overflow-x-hidden overflow-y-auto',
          asideSurface,
          'px-4 py-6 transition-transform duration-300 ease-[cubic-bezier(.22,.61,.36,1)]',
          'motion-reduce:transition-none print:hidden lg:z-20 lg:translate-x-0 lg:shadow-none',
          open ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <Link href="/busqueda" onClick={close} className="group flex shrink-0 items-center pb-6">
          <img
            src={light ? '/MarcaAthlonX/MarcaHorizontalClara.svg' : '/MarcaAthlonX/MarcaHorizontal.svg'}
            alt="AthlonX"
            style={{ width: 207, height: 28, maxWidth: 'none' }}
            className="shrink-0 transition duration-300 group-hover:brightness-110"
          />
        </Link>
        {settingsSections && (
          <button
            type="button"
            onClick={() => {
              close()
              settingsNav?.onBack?.()
            }}
            className={`mb-3 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-300 ${idleItem}`}
          >
            <ArrowLeft size={18} className="shrink-0" aria-hidden="true" />
            <span className="font-barlow text-[18px] font-semibold leading-none">Volver al panel</span>
          </button>
        )}
        <p className={`px-3 pb-3 font-body text-[10px] font-semibold uppercase tracking-[0.24em] ${muted}`}>{settingsSections ? (settingsNav?.title ?? 'Mi perfil') : 'Menú'}</p>
        <nav ref={navRef} className="relative flex flex-col gap-1">
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute left-0 top-0 w-full rounded-xl bg-gradient-to-r from-[#b4ff45] to-[#a2f02e]',
              'shadow-[0_8px_24px_-8px_rgba(180,255,69,.55)] transition-[transform,height,opacity] duration-500 ease-[cubic-bezier(.22,.61,.36,1)] motion-reduce:transition-none',
            ].join(' ')}
            style={{ transform: `translateY(${indicator.top}px)`, height: indicator.height, opacity: indicator.visible ? 1 : 0 }}
          />
          {settingsSections &&
            settingsSections.map((section) => {
              const isActive = section.id === settingsNav?.activeSection
              const Icon = section.icon ?? settingsSectionIcons[section.id] ?? Circle
              return (
                <button
                  key={section.id}
                  type="button"
                  ref={(node) => {
                    itemRefs.current[`section:${section.id}`] = node
                  }}
                  onClick={() => {
                    close()
                    settingsNav?.onSection(section.id)
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={[
                    'relative z-10 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left',
                    'transition-colors duration-300 motion-reduce:transition-none',
                    isActive ? 'font-semibold text-[#07131e]' : idleItem,
                  ].join(' ')}
                >
                  <Icon size={18} className="shrink-0" aria-hidden="true" />
                  <span className="font-barlow text-[18px] font-semibold leading-none">{section.label}</span>
                </button>
              )
            })}
          {!settingsSections &&
            !shownNavigation &&
            Array.from({ length: 6 }, (_, index) => (
              <div key={`cargando-${index}`} aria-hidden="true" className="flex items-center gap-3 px-3 py-2.5">
                <span className={`h-[18px] w-[18px] shrink-0 animate-pulse rounded-md ${light ? 'bg-[#0b1d2c]/10' : 'bg-white/[.08]'}`} />
                <span className={`h-3.5 animate-pulse rounded-md ${light ? 'bg-[#0b1d2c]/10' : 'bg-white/[.08]'}`} style={{ width: `${[58, 72, 50, 66, 54, 62][index]}%` }} />
              </div>
            ))}
          {!settingsSections &&
            shownNavigation?.map(({ label, icon: Icon, href, disabled, notice }) => {
              if (disabled)
                return (
                  <div key={label} aria-disabled="true" title={notice || calendarNotice} className={`relative z-10 flex w-full cursor-default items-center gap-3 rounded-xl px-3 py-2.5 ${muted}`}>
                    <Icon size={18} className="shrink-0" />
                    <span className="font-barlow text-[18px] font-semibold leading-none">{label}</span>
                    <span className={`ml-auto rounded-full border px-2 py-0.5 font-body text-[9px] font-semibold uppercase tracking-[0.12em] ${pronto}`}>Pronto</span>
                  </div>
                )
              if (!href) return null
              const isActive = href === activeHref
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={close}
                  ref={(node) => {
                    itemRefs.current[href] = node
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={[
                    'group relative z-10 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                    'duration-300 motion-reduce:transition-none',
                    isActive ? 'font-semibold text-[#07131e]' : idleItem,
                  ].join(' ')}
                >
                  <Icon size={18} className={`shrink-0 transition-transform duration-300 motion-reduce:transform-none ${isActive ? '' : 'group-hover:translate-x-0.5 group-hover:scale-110'}`} />
                  <span className="font-barlow text-[18px] font-semibold leading-none">{label}</span>
                  {href === '/carga-salud' && pendingLoad > 0 && (
                    <span
                      role="status"
                      aria-label={`Tienes ${pendingLoad} pendiente${pendingLoad === 1 ? '' : 's'} en Carga y salud`}
                      className="ml-auto h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--ax-danger-text)] shadow-[0_0_0_3px_var(--ax-surface)]"
                    />
                  )}
                </Link>
              )
            })}
        </nav>
      </aside>
    </>
  )
}
