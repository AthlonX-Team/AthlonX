'use client'

import { Card, CardHeader } from '../../../../../../Components/mi-equipo/ui';
import { formatUsd } from '../../../../../../lib/admin';
import { toDraft } from '../../_components/utils';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock3({ vm }: { vm: PageVm }) {
  const { draft, setDraft, listed } = vm
  return (
    <>
      <Card>
                <CardHeader id="planes-lista" title="Catálogo" subtitle="En el orden en que se muestran" />
                <ul className="mt-5 space-y-2">
                  {listed.map((plan) => (
                    <li key={plan.code}>
                      <button
                        type="button"
                        onClick={() => setDraft(toDraft(plan))}
                        aria-current={draft?.code === plan.code ? 'true' : undefined}
                        className={
                          draft?.code === plan.code
                            ? 'w-full rounded-[14px] border border-[var(--ax-accent)] p-4 text-left'
                            : 'w-full rounded-[14px] border border-[var(--ax-line)] p-4 text-left hover:border-[var(--ax-line-strong)]'
                        }
                      >
                        <span className="block font-display text-[26px] uppercase leading-none text-[var(--ax-accent-text)]">{plan.name}</span>
                        {plan.tagline && <span className="mt-1.5 block text-xs text-[var(--ax-text-secondary)]">{plan.tagline}</span>}
                        <span className="mt-2 block text-sm text-[var(--ax-text)]">{plan.price_pending ? 'Precio por definir' : plan.monthly_price === 0 ? 'Gratis' : `${formatUsd(plan.monthly_price)} al mes`}</span>
                        <span className="mt-1 block text-xs text-[var(--ax-muted)]">
                          {plan.kind === 'grupo' ? `${plan.seats} cuentas` : plan.annual_enabled ? 'Mensual o anual' : 'Solo mensual'}
                          {!plan.is_active && ' · Inactivo (no se muestra)'}
                        </span>
                      </button>
                    </li>
                  ))}
                  {listed.length === 0 && <li className="text-sm text-[var(--ax-muted)]">No hay planes en este grupo.</li>}
                </ul>
              </Card>
    </>
  )
}
