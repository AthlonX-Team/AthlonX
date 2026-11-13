'use client'

import type { useMenuState } from '../hooks/use-menu-state';

export function createMenuPart1(ctx: ReturnType<typeof useMenuState>) {
  const { setOpen } = ctx

  function closeMenu() {
      setOpen(false);
    }
  // El acceso se abre sobre la página actual, sin cambiar de ruta.
    function openAuth(mode: "login" | "register") {
      closeMenu();
      window.dispatchEvent(new CustomEvent("athlonx-auth", { detail: mode }));
    }

  return {
    closeMenu,
    openAuth,
  }
}
