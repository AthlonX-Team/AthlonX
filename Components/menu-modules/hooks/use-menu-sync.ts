import { useEffect, useLayoutEffect } from 'react';
import type { MenuVm } from './use-menu-state';

// Efectos de menu: sincronizan con el estado y con los datos.
export function useMenuSync(vm: MenuVm) {
  const { open, setOpen, activeHref, linkRefs, setIndicator } = vm
  useLayoutEffect(() => {
      function measure() {
        const el = activeHref ? linkRefs.current[activeHref] : null;
        if (!el) {
          setIndicator((current) => (current.visible ? { ...current, visible: false } : current));
          return;
        }
        setIndicator({ left: el.offsetLeft, width: el.offsetWidth, visible: true });
      }
      measure();
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }, [activeHref]);
  
  // Con el menú móvil abierto: se bloquea el scroll, se cierra con Escape y al pasar a escritorio.
    useEffect(() => {
      if (!open) return;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
  
      function handleKey(event: KeyboardEvent) {
        if (event.key === "Escape") setOpen(false);
      }
      function handleResize() {
        if (window.matchMedia("(min-width: 768px)").matches) setOpen(false);
      }
  
      window.addEventListener("keydown", handleKey);
      window.addEventListener("resize", handleResize);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener("keydown", handleKey);
        window.removeEventListener("resize", handleResize);
      };
    }, [open]);
}
