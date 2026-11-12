'use client'

export const PUBLIC_ORDER = ["/", "/nosotros", "/planes", "/novedades", "/contactanos"];
export const EXIT_MS = 380;
export const ENTER_MS = 520;
export const GLASS = "blur(14px) saturate(120%)";
// Marca que queda guardada mientras el usuario no ha terminado de restablecer su contraseña.
export const RECOVERY_KEY = "athlonx-recovery-pending";
export function basePath(href: string) {
  return href.split(/[?#]/)[0] || "/";
}
export function wait(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
}
export function setRecoveryPending(value: boolean) {
  try {
    if (value) window.localStorage.setItem(RECOVERY_KEY, "1");
    else window.localStorage.removeItem(RECOVERY_KEY);
  } catch {
    // Si el navegador bloquea el almacenamiento, el restablecimiento sigue funcionando en la misma pestaña.
  }
}
export function isRecoveryPending() {
  try {
    return window.localStorage.getItem(RECOVERY_KEY) === "1";
  } catch {
    return false;
  }
}

// Vive en el layout raíz: el menú, el fondo y el acceso no se desmontan al cambiar de página.
// Solo el contenido (.site-page) se desliza: sale por un lado y entra por el otro.
