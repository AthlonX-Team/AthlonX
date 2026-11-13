'use client'

import { X } from 'lucide-react';
import Menu from '../../menu';
import SiteBackground from '../../site-background';
import AuthPanel from '../../auth-panel';
import { GLASS } from '../../site-chrome/utils';
import type { SitechromeVm } from '../hooks/use-site-chrome-state';

export function SitechromeBlock1({ vm }: { vm: SitechromeVm }) {
  const { children, pageRef, isPublic, auth, closeAuth, handleClickCapture } = vm
  return (
    <>
      <div onClickCapture={handleClickCapture}>
              {isPublic && <SiteBackground />}
              {isPublic && <Menu />}
              <div ref={pageRef} className="site-page">
                {children}
              </div>
            </div>
      {auth.mode && (
              <div
                className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto px-4 py-4 sm:px-6 sm:py-6"
                style={{
                  backgroundColor: auth.shown ? "rgba(3, 10, 16, 0.6)" : "rgba(3, 10, 16, 0)",
                  backdropFilter: auth.shown ? GLASS : "blur(0px)",
                  WebkitBackdropFilter: auth.shown ? GLASS : "blur(0px)",
                  transition: "background-color 600ms ease, backdrop-filter 600ms ease, -webkit-backdrop-filter 600ms ease",
                }}
              >
                <div
                  className={`relative flex max-h-[calc(100dvh-2rem)] min-h-0 w-full max-w-2xl flex-col transition-all duration-500 ease-out ${auth.shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-[.97] opacity-0"}`}
                  style={{ transitionDelay: auth.shown ? "180ms" : "0ms" }}
                >
                  <button
                    type="button"
                    aria-label="Cerrar formulario"
                    onClick={closeAuth}
                    className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-[5px] border border-white/15 bg-[#0b141e]/90 text-slate-300 shadow-lg transition hover:border-[#B4FF45] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B4FF45]"
                  >
                    <X size={18} />
                  </button>
                  <AuthPanel initialMode={auth.mode} />
                </div>
              </div>
            )}
    </>
  )
}
