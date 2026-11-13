import { useEffect, useLayoutEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { AuthMode } from '../../site-chrome/types';
import { isRecoveryPending, setRecoveryPending } from '../../site-chrome/utils';
import type { SitechromeVm } from './use-site-chrome-state';

// Efectos de site-chrome: sincronizan con el estado y con los datos.
export function useSitechromeSync(vm: SitechromeVm) {
  const { pathname, router, arrived, closeTimer, isPublic, auth, setAuth, openAuth, closeAuth, slideTo } = vm
  // Cuando la nueva página ya está montada en el DOM, avisa a la animación para que la despliegue.
    useLayoutEffect(() => {
      arrived.current?.();
      arrived.current = null;
    }, [pathname]);
  
  // El menú pide navegar a otra página del sitio.
    useEffect(() => {
      function handleNavigate(event: Event) {
        void slideTo((event as CustomEvent<string>).detail);
      }
      window.addEventListener("athlonx-navigate", handleNavigate);
      return () => window.removeEventListener("athlonx-navigate", handleNavigate);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, router]);
  
  // Cualquier botón del sitio puede abrir el acceso con este evento.
    useEffect(() => {
      function handleAuthEvent(event: Event) {
        const mode = (event as CustomEvent<AuthMode>).detail;
        if (mode === "login" || mode === "register") openAuth(mode);
      }
      window.addEventListener("athlonx-auth", handleAuthEvent);
      return () => window.removeEventListener("athlonx-auth", handleAuthEvent);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  
  // Las páginas públicas siempre usan el tema oscuro original. El tema del panel no debe quedarse en el sitio.
    useEffect(() => {
      if (!isPublic) return
      document.documentElement.removeAttribute("data-theme")
    }, [isPublic, pathname])
  
  // Al iniciar sesión o crear la cuenta, el modal se cierra. La sesión se conserva.
    useEffect(() => {
      function handleAuthDone() {
        if (closeTimer.current) window.clearTimeout(closeTimer.current)
        setAuth({ mode: null, shown: false })
      }
      window.addEventListener("athlonx-auth-done", handleAuthDone)
      return () => window.removeEventListener("athlonx-auth-done", handleAuthDone)
    }, [])
  
  // Enlaces de restablecimiento: Supabase abre el sitio con la sesión temporal de recuperación.
    // La marca se guarda para que el formulario siga disponible si la página se recarga o se cambia de pestaña.
    useEffect(() => {
      if (!supabase) return;
      const client = supabase;
      if (window.location.hash.includes("type=recovery")) setRecoveryPending(true);
      if (isRecoveryPending()) {
        void client.auth.getSession().then(({ data }) => {
          if (data.session) openAuth("reset");
          else setRecoveryPending(false);
        });
      }
      const { data } = client.auth.onAuthStateChange((event) => {
        if (event === "PASSWORD_RECOVERY") {
          setRecoveryPending(true);
          openAuth("reset");
        }
      });
      return () => data.subscription.unsubscribe();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
  
  // Con el acceso abierto: la página no se mueve, pero la barra de desplazamiento se mantiene visible.
    useEffect(() => {
      if (!auth.mode) return;
      const scrollY = window.scrollY;
      const html = document.documentElement;
      const body = document.body;
      const previous = {
        htmlOverflow: html.style.overflowY,
        bodyPosition: body.style.position,
        bodyTop: body.style.top,
        bodyWidth: body.style.width,
      };
      html.style.overflowY = "scroll";
      body.style.position = "fixed";
      body.style.top = `-${scrollY}px`;
      body.style.width = "100%";
  
      function handleKey(event: KeyboardEvent) {
        if (event.key === "Escape" && auth.mode !== "reset") closeAuth();
      }
      window.addEventListener("keydown", handleKey);
  
      return () => {
        html.style.overflowY = previous.htmlOverflow;
        body.style.position = previous.bodyPosition;
        body.style.top = previous.bodyTop;
        body.style.width = previous.bodyWidth;
        window.scrollTo(0, scrollY);
        window.removeEventListener("keydown", handleKey);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [auth.mode]);
}
