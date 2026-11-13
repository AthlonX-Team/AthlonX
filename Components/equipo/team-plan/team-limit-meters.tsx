'use client'

import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { TeamUsage } from './types'

export function TeamLimitMeters({ usage, keys }: { usage: TeamUsage; keys: Array<[string, string]> }) {
  return (
    <div className="flex flex-col gap-3.5">
      {keys.map(([key, label]) => (
        <LimitMeter key={key} label={label} used={usage.usage?.[key] ?? 0} limit={usage.limits?.[key] ?? null} />
      ))}
    </div>
  )
}

// Mi perfil · Roles: personas con permiso de tesorero (ven y registran las finanzas).
