'use client'

import { cx } from '../../mi-equipo/ui'
import { TournamentSport } from './types'

export function BannerArt({ sport, className }: { sport: TournamentSport; className?: string }) {
  const line = { stroke: 'var(--ax-accent)', strokeOpacity: 0.16, strokeWidth: 2, fill: 'none' }
  return (
    <svg viewBox="0 0 1104 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={cx('absolute inset-0 h-full w-full', className)}>
      <defs>
        <radialGradient id={`ax-banner-glow-${sport}`} cx="0.78" cy="0.2" r="0.55">
          <stop offset="0" stopColor="var(--ax-accent)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--ax-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1104" height="200" fill={`url(#ax-banner-glow-${sport})`} />
      <line x1="552" y1="0" x2="552" y2="200" {...line} />
      {sport === 'rugby' && (
        <g>
          <line x1="331" y1="0" x2="331" y2="200" {...line} strokeDasharray="9 9" />
          <line x1="773" y1="0" x2="773" y2="200" {...line} strokeDasharray="9 9" />
          <line x1="155" y1="0" x2="155" y2="200" {...line} />
          <line x1="949" y1="0" x2="949" y2="200" {...line} />
          <path d="M963 36v120M1023 36v120M963 100h60" {...line} strokeWidth={3} />
        </g>
      )}
      {sport === 'futbol' && (
        <g>
          <circle cx="552" cy="100" r="70" {...line} />
          <rect x="949" y="40" width="220" height="120" {...line} />
          <rect x="1049" y="72" width="110" height="56" {...line} />
          <rect x="-66" y="40" width="220" height="120" {...line} />
        </g>
      )}
      {sport === 'baloncesto' && (
        <g>
          <circle cx="552" cy="100" r="60" {...line} />
          <rect x="927" y="60" width="220" height="80" {...line} />
          <path d="M1037 -10a110 110 0 0 0 0 220" {...line} />
          <rect x="-44" y="60" width="220" height="80" {...line} />
        </g>
      )}
    </svg>
  )
}
