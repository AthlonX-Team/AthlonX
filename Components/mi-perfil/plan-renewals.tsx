'use client'

import { useEffect, useState } from 'react'
import { loadRenewals, setRenewalReminders, type AccountType, type PlanRenewal } from '../../lib/account-plans'
import { Badge, Button } from '../mi-equipo/ui'

function dueLabel(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)))
}

// Planes pagados de la cuenta: cada uno se renueva a mano. "No renovar" solo apaga los recordatorios por correo.
export function PlanRenewals({ accountType, accountId, onRenew }: { accountType: AccountType; accountId: string; onRenew: (planCode: string) => void }) {
  const [rows, setRows] = useState<PlanRenewal[]>([])
  const [confirming, setConfirming] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadRenewals(accountType, accountId)
      .then(setRows)
      .catch((err: Error) => setError(err.message))
  }, [accountType, accountId])

  async function toggle(row: PlanRenewal, enabled: boolean) {
    setSaving(true)
    setError(null)
    try {
      await setRenewalReminders(accountType, accountId, row.code, enabled)
      setRows((current) => current.map((item) => (item.code === row.code ? { ...item, renewal_reminders: enabled } : item)))
      setConfirming(null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (!rows.length && !error) return null
  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-muted)]">Renovación</p>
      <p className="text-sm text-[var(--ax-muted)]">Los planes no se renuevan solos. Te avisamos por correo 3 días y 1 día antes. Si no renuevas, el plan sigue activo 1 día más y luego pasa a Free.</p>
      {error && (
        <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
          {error}
        </p>
      )}
      <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
        {rows.map((row) => (
          <li key={row.code} className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--ax-text)]">{row.name}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">Vence el {dueLabel(row.due_date)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {!row.renewal_reminders && <Badge tone="warning">No se renovará</Badge>}
                <Button size="sm" variant="primary" onClick={() => onRenew(row.code)}>
                  Renovar
                </Button>
                {row.renewal_reminders ? (
                  <Button size="sm" variant="secondary" onClick={() => setConfirming(row.code)} disabled={saving}>
                    No renovar
                  </Button>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => void toggle(row, true)} disabled={saving}>
                    Volver a recibir avisos
                  </Button>
                )}
              </div>
            </div>
            {confirming === row.code && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[var(--ax-surface-raised)] p-3 text-sm text-[var(--ax-text)]">
                <span>Dejarás de recibir recordatorios. El plan sigue activo hasta su vencimiento, el {dueLabel(row.due_date)}.</span>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setConfirming(null)}>
                    Cancelar
                  </Button>
                  <Button size="sm" variant="primary" disabled={saving} onClick={() => void toggle(row, false)}>
                    Confirmar
                  </Button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
