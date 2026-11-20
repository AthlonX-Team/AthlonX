'use client'

// Fuerza simple: largo, números y mezcla de mayúsculas y símbolos.
export function strengthOf(password: string) {
  if (!password) return 0
  let score = password.length >= 8 ? 1 : 0
  if (/\d/.test(password)) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1
  return score
}

const strengthLabels = ['Muy corta', 'Débil', 'Aceptable', 'Segura', 'Muy segura']

export function StrengthMeter({ password }: { password: string }) {
  if (!password) return null
  const strength = strengthOf(password)
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div aria-hidden="true" className="flex gap-1">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={`h-1 flex-1 rounded-full ${strength >= step ? 'bg-[var(--ax-accent)]' : 'bg-[var(--ax-line-strong)]'}`} />
        ))}
      </div>
      <p className="text-xs text-[var(--ax-muted)]">{strengthLabels[strength]} · 8 caracteres o más, con números</p>
    </div>
  )
}
