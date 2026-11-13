'use client'

import { Info } from 'lucide-react';
import { Button, Card, CardHeader, FieldLabel, Notice, PageHeader, Segment, inputClass } from '../../../../../../Components/mi-equipo/ui';
import { formatUsd, promoStatus } from '../../../../../../lib/admin';
import { planOptions, statusTone } from '../../_components/utils';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { canEdit, promos, editingId, code, setCode, type, setType, amount, setAmount, plans, maxUses, setMaxUses, starts, setStarts, ends, setEnds, active, setActive, saving, message, clearForm, openPromo, togglePlan, save } = vm
  return (
    <>
      <PageHeader title="Promociones" />
      {message && <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>{message.text}</Notice>}
      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
              <Card>
                <CardHeader id="promo-form" title={editingId ? 'Editar código' : 'Nuevo código'} />
                <div className="mt-6 space-y-5">
                  <label className="block">
                    <FieldLabel>Código</FieldLabel>
                    <input className={inputClass} placeholder="VERANO25" value={code} disabled={!canEdit} onChange={(e) => setCode(e.target.value)} />
                  </label>
                  <div>
                    <FieldLabel>Tipo de descuento</FieldLabel>
                    <div className="flex gap-2">
                      <Segment active={type === 'percent'} label="Porcentaje" onClick={() => setType('percent')} disabled={!canEdit} />
                      <Segment active={type === 'fixed'} label="Monto fijo" onClick={() => setType('fixed')} disabled={!canEdit} />
                    </div>
                  </div>
                  <label className="block">
                    <FieldLabel>{type === 'percent' ? 'Descuento (%)' : 'Descuento (US$)'}</FieldLabel>
                    <input className={inputClass} inputMode="decimal" value={amount} disabled={!canEdit} onChange={(e) => setAmount(e.target.value)} />
                  </label>
                  <div>
                    <FieldLabel>Aplica a</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      {planOptions.map((plan) => (
                        <Segment key={plan.code} active={plans.includes(plan.code)} label={plan.name} onClick={() => togglePlan(plan.code)} disabled={!canEdit} />
                      ))}
                    </div>
                  </div>
                  <label className="block">
                    <FieldLabel>Límite de usos</FieldLabel>
                    <input className={inputClass} inputMode="numeric" placeholder="Vacío = sin límite" value={maxUses} disabled={!canEdit} onChange={(e) => setMaxUses(e.target.value)} />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <FieldLabel>Inicio</FieldLabel>
                      <input className={inputClass} type="date" value={starts} disabled={!canEdit} onChange={(e) => setStarts(e.target.value)} />
                    </label>
                    <label className="block">
                      <FieldLabel>Vence</FieldLabel>
                      <input className={inputClass} type="date" value={ends} disabled={!canEdit} onChange={(e) => setEnds(e.target.value)} />
                    </label>
                  </div>
                  <div>
                    <FieldLabel>Estado</FieldLabel>
                    <div className="flex gap-2">
                      <Segment active={active} label="Activo" onClick={() => setActive(true)} disabled={!canEdit} />
                      <Segment active={!active} label="Pausado" onClick={() => setActive(false)} disabled={!canEdit} />
                    </div>
                  </div>
                </div>
                <div className="mt-8 flex justify-end gap-3">
                  {editingId && <Button variant="secondary" onClick={clearForm}>Cancelar</Button>}
                  <Button variant="primary" onClick={() => void save()} disabled={!canEdit || saving}>
                    {saving ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear código'}
                  </Button>
                </div>
              </Card>
      
              <Card>
                <CardHeader id="promo-lista" title="Códigos" />
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="text-[11px] uppercase tracking-[.14em] text-[var(--ax-muted)]">
                      <tr>
                        <th className="py-2 font-semibold">Código</th>
                        <th className="py-2 font-semibold">Descuento</th>
                        <th className="py-2 font-semibold">Planes</th>
                        <th className="py-2 font-semibold">Usos</th>
                        <th className="py-2 font-semibold">Vence</th>
                        <th className="py-2 font-semibold">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {promos.map((promo) => {
                        const status = promoStatus({ is_active: promo.is_active, starts_at: promo.starts_at, ends_at: promo.ends_at, max_uses: promo.max_uses, uses_count: promo.uses_count })
                        return (
                          <tr key={promo.id} className="cursor-pointer border-t border-[var(--ax-line)] hover:bg-[var(--ax-surface-raised)]" onClick={() => canEdit && openPromo(promo)}>
                            <td className="py-3 font-semibold text-[var(--ax-text)]">{promo.code}</td>
                            <td className="py-3">{promo.discount_type === 'percent' ? `${promo.amount}%` : formatUsd(promo.amount)}</td>
                            <td className="py-3">{promo.applies_to_plans.map((p) => planOptions.find((o) => o.code === p)?.name ?? p).join(', ')}</td>
                            <td className="py-3">{promo.uses_count} / {promo.max_uses ?? '∞'}</td>
                            <td className="py-3">{promo.ends_at ? promo.ends_at.slice(0, 10) : 'Sin límite'}</td>
                            <td className="py-3 font-semibold" style={{ color: statusTone[status] }}>{status}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  {promos.length === 0 && <p className="py-6 text-sm text-[var(--ax-muted)]">Todavía no hay códigos.</p>}
                </div>
              </Card>
            </div>
    </>
  )
}
