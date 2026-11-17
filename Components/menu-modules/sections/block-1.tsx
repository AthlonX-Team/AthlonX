'use client'

import Link from 'next/link'
import { Menu as MenuIcon, X, ArrowUpRight } from 'lucide-react'
import { links } from '../../menu/utils'
import { useSignedIn } from '../../use-signed-in'
import type { MenuVm } from '../hooks/use-menu-state'

export function MenuBlock1({ vm }: { vm: MenuVm }) {
  const { open, setOpen, activeLabel, linkRefs, indicator, closeMenu, openAuth } = vm
  const signedIn = useSignedIn() === true
  return (
    <>
      <header className="relative z-50 px-4 pt-4 md:px-8 md:pt-8">
        <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/15 bg-[#07111d]/70 px-5  shadow-2xl backdrop-blur-xl md:px-7">
          <Link href="/" aria-label="AthlonX, inicio" className="shrink-0 transition hover:opacity-80">
            <img className="w-40 md:w-48" src="/Logo/Horizontal-claro.png" alt="AthlonX" />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            <div className="relative flex items-center gap-8">
              {links.map((link) => (
                <Link
                  key={link.label}
                  ref={(el) => {
                    linkRefs.current[link.href] = el
                  }}
                  href={link.href}
                  className={`font-heading group relative py-2 text-sm font-semibold transition-colors ${activeLabel === link.label ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  <span>{link.label}</span>
                </Link>
              ))}
              <span
                aria-hidden="true"
                className={[
                  'pointer-events-none absolute -bottom-0.5 h-0.5 rounded-full bg-[#B4FF45] shadow-[0_0_10px_#B4FF45]',
                  'transition-[left,width,opacity] duration-500 ease-out',
                  indicator.visible ? 'opacity-100' : 'opacity-0',
                ].join(' ')}
                style={{ left: indicator.left, width: indicator.width }}
              />
            </div>
            {signedIn ? (
              <Link
                href="/busqueda"
                className="inline-flex items-center gap-2 rounded-full border border-[#B4FF45] px-5 py-3 text-sm font-bold text-[#d9ffb1] transition hover:bg-[#B4FF45] hover:text-[#10151b]"
              >
                <span>Mi cuenta</span>
                <ArrowUpRight size={16} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="inline-flex items-center gap-2 rounded-full border border-[#B4FF45] px-5 py-3 text-sm font-bold text-[#d9ffb1] transition hover:bg-[#B4FF45] hover:text-[#10151b]"
              >
                <span>Iniciar sesión</span>
                <ArrowUpRight size={16} />
              </button>
            )}
          </div>

          <button
            type="button"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((current) => !current)}
            className="relative h-11 w-11 rounded-xl border border-white/15 text-white transition hover:border-[#B4FF45] hover:text-[#B4FF45] active:scale-95 md:hidden"
          >
            <MenuIcon
              size={23}
              aria-hidden="true"
              className={`absolute inset-0 m-auto transition-all duration-300 ease-out ${open ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}
            />
            <X size={23} aria-hidden="true" className={`absolute inset-0 m-auto transition-all duration-300 ease-out ${open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'}`} />
          </button>
        </nav>

        <div
          id="mobile-menu"
          className={[
            'absolute left-4 right-4 top-[calc(100%+0.5rem)] origin-top overflow-hidden rounded-2xl border',
            'border-white/15 bg-[#0b1724]/95 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-out',
            'md:hidden',
            open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-3 scale-95 opacity-0',
          ].join(' ')}
        >
          <div className="p-3">
            {links.map((link, index) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                style={{ transitionDelay: open ? `${90 + index * 60}ms` : '0ms' }}
                className={[
                  'font-heading flex items-center justify-between rounded-xl px-4 py-4 text-lg font-semibold',
                  'text-slate-200 transition-all duration-300 ease-out hover:bg-white/10 hover:text-[#B4FF45]',
                  'active:scale-[0.98]',
                  open ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0',
                ].join(' ')}
              >
                <span>{link.label}</span>
                <ArrowUpRight size={18} />
              </Link>
            ))}
            {signedIn ? (
              <Link
                href="/busqueda"
                onClick={closeMenu}
                style={{ transitionDelay: open ? '330ms' : '0ms' }}
                className={[
                  'mt-2 block w-full rounded-xl bg-[#B4FF45] px-4 py-4 text-center font-bold text-[#10151b]',
                  'transition-all duration-300 ease-out hover:bg-[#c8ff7a] active:scale-[0.98]',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                ].join(' ')}
              >
                Mi cuenta
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('login')}
                  style={{ transitionDelay: open ? '330ms' : '0ms' }}
                  className={[
                    'mt-2 block w-full rounded-xl bg-[#B4FF45] px-4 py-4 text-center font-bold text-[#10151b]',
                    'transition-all duration-300 ease-out hover:bg-[#c8ff7a] active:scale-[0.98]',
                    open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                  ].join(' ')}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  style={{ transitionDelay: open ? '390ms' : '0ms' }}
                  className={[
                    'mt-2 block w-full rounded-xl border border-white/20 px-4 py-4 text-center font-bold text-white',
                    'transition-all duration-300 ease-out hover:bg-white/10 active:scale-[0.98]',
                    open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0',
                  ].join(' ')}
                >
                  Registrarse
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      {/* Fondo oscuro detrás del menú móvil. Va fuera del encabezado para quedar debajo de la barra. */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-out md:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      />
    </>
  )
}
