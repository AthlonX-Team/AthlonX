// Líneas de cancha como textura: el borde, la línea de medio campo y el círculo central. Decorativo, no se lee.
export function PitchLines({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full text-[#B4FF45] opacity-[.08] ${className}`}>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="20" y="20" width="760" height="460" rx="4" />
        <line x1="400" y1="20" x2="400" y2="480" />
        <circle cx="400" cy="250" r="70" />
      </g>
      <circle cx="400" cy="250" r="4" fill="currentColor" />
    </svg>
  )
}
