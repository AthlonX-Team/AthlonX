// Colores de la barra lateral en modo claro y oscuro.
export function sidebarTokens(light: boolean) {
  return {
    asideSurface: light
      ? 'border-r border-[#d3dde6] bg-white text-[#0b1d2c] shadow-[14px_0_40px_-28px_rgba(11,29,44,.28)]'
      : 'border-r border-[#1d3a4d] bg-gradient-to-b from-[#0a1b2a] via-[#081522] to-[#07131e] text-white shadow-2xl',
    muted: light ? 'text-[#5b7185]' : 'text-[#5f7d91]',
    idleItem: light ? 'text-[#26394a] hover:bg-[#0b1d2c]/[.05] hover:text-[#0b1d2c]' : 'text-[#c9d6e0] hover:bg-white/[.06] hover:text-white',
    pronto: light ? 'border-[#bccad6] text-[#3f7d00]' : 'border-[#29485d] text-[#b4ff45]/80',
  }
}
