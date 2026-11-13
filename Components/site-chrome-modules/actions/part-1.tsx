'use client'

import { MouseEvent } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { ENTER_MS, EXIT_MS, PUBLIC_ORDER, basePath, setRecoveryPending, wait } from '../../site-chrome/utils';
import type { useSitechromeState } from '../hooks/use-site-chrome-state';

export function createSitechromePart1(ctx: ReturnType<typeof useSitechromeState>) {
  const { pathname, router, pageRef, busy, arrived, closeTimer, isPublic, auth, setAuth } = ctx

  function openAuth(mode: AuthMode) {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
      setAuth({ mode, shown: false });
      window.setTimeout(() => setAuth((current) => (current.mode === mode ? { ...current, shown: true } : current)), 30);
    }
  // Solo la X (o Escape en inicio de sesión y registro) cierra el acceso. Tocar fuera no lo cierra.
    function closeAuth() {
      // Si cierra a mitad del restablecimiento, se cierra la sesión temporal del enlace.
      if (auth.mode === "reset") {
        setRecoveryPending(false);
        if (supabase) void supabase.auth.signOut();
      }
      setAuth((current) => ({ ...current, shown: false }));
      closeTimer.current = window.setTimeout(() => setAuth({ mode: null, shown: false }), 450);
    }
  async function slideTo(href: string) {
      const page = pageRef.current;
      const from = PUBLIC_ORDER.indexOf(basePath(pathname));
      const to = PUBLIC_ORDER.indexOf(basePath(href));
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  
      if (!page || busy.current || from === -1 || to === -1 || from === to || reduceMotion) {
        router.push(href);
        return;
      }
  
      busy.current = true;
      // Avanzar (inicio → nosotros): el contenido sale a la izquierda y entra desde la derecha. Retroceder: al revés.
      const forward = to > from;
      const exitX = forward ? "-100%" : "100%";
      const enterX = forward ? "100%" : "-100%";
  
      const arrival = new Promise<void>((resolve) => {
        arrived.current = resolve;
      });
  
      // 1. El contenido actual sale.
      page.style.transition = `transform ${EXIT_MS}ms cubic-bezier(0.4, 0, 0.2, 1), opacity ${EXIT_MS}ms ease`;
      page.style.transform = `translateX(${exitX})`;
      page.style.opacity = "0";
  
      // 2. La página nueva se monta mientras el anterior ya salió.
      router.push(href);
      await Promise.all([wait(EXIT_MS), Promise.race([arrival, wait(2500)])]);
  
      // 3. Se coloca fuera de pantalla, sin animación, y entra por el lado contrario.
      page.style.transition = "none";
      page.style.transform = `translateX(${enterX})`;
      page.style.opacity = "1";
      void page.offsetWidth;
      page.style.transition = `transform ${ENTER_MS}ms cubic-bezier(0.22, 0.8, 0.2, 1), opacity ${ENTER_MS}ms ease`;
      page.style.transform = "translateX(0)";
      await wait(ENTER_MS);
  
      // 4. Se quita la transformación: así los elementos fixed vuelven a centrarse en pantalla.
      page.style.transition = "";
      page.style.transform = "";
      page.style.opacity = "";
      busy.current = false;
    }
  // Los enlaces internos de páginas públicas usan el mismo desplazamiento.
    function handleClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!isPublic || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as HTMLElement).closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/") || href.startsWith("//")) return;
      event.preventDefault();
      void slideTo(href);
    }

  return {
    openAuth,
    closeAuth,
    slideTo,
    handleClickCapture,
  }
}

export type AuthMode = "login" | "register" | "reset";
