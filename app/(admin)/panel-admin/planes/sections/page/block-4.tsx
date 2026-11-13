'use client'

import { Button, Card, CardHeader, FieldLabel, Segment, inputClass } from '../../../../../../Components/mi-equipo/ui';
import { flagLabels, limitLabels } from '../../_components/utils';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock4({ vm }: { vm: PageVm }) {
  const { draft, setDraft, saving, update, baseOptions, save } = vm
  return (
    <>
      {draft ? (
                <Card>
                  <CardHeader id="planes-editor" title={`Editar ${draft.name}`} subtitle={`Código: ${draft.code}`} size="lg" />
                  <div className="mt-6 grid gap-5 md:grid-cols-2">
                    <label className="block">
                      <FieldLabel>Nombre del plan</FieldLabel>
                      <input className={inputClass} value={draft.name} onChange={(e) => update('name', e.target.value)} />
                    </label>
                    <label className="block">
                      <FieldLabel>Frase de la tarjeta</FieldLabel>
                      <input className={inputClass} value={draft.tagline} placeholder="Para jugar y organizar tu vida" onChange={(e) => update('tagline', e.target.value)} />
                    </label>
                    <div>
                      <FieldLabel>Estado</FieldLabel>
                      <div className="flex gap-2">
                        <Segment active={draft.active} label="Activo" onClick={() => update('active', true)} />
                        <Segment active={!draft.active} label="Inactivo" onClick={() => update('active', false)} />
                      </div>
                    </div>
                    <label className="block">
                      <FieldLabel>Orden en la página</FieldLabel>
                      <input className={inputClass} inputMode="numeric" value={draft.sort} onChange={(e) => update('sort', e.target.value)} />
                    </label>
                    <label className="block">
                      <FieldLabel>Precio mensual (US$)</FieldLabel>
                      <input className={inputClass} inputMode="decimal" value={draft.monthly} onChange={(e) => update('monthly', e.target.value)} />
                    </label>
                    <div>
                      <FieldLabel>Precio por definir</FieldLabel>
                      <div className="flex gap-2">
                        <Segment active={draft.pricePending} label="Sí" onClick={() => update('pricePending', true)} />
                        <Segment active={!draft.pricePending} label="No" onClick={() => update('pricePending', false)} />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>Pago anual</FieldLabel>
                      {draft.kind === 'grupo' ? (
                        <p className="text-sm text-[var(--ax-muted)]">Los planes de grupo solo se cobran al mes.</p>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <Segment active={draft.annualEnabled} label="Disponible" onClick={() => update('annualEnabled', true)} />
                          <Segment active={!draft.annualEnabled} label="No disponible" onClick={() => update('annualEnabled', false)} />
                        </div>
                      )}
                    </div>
                    {draft.kind === 'individual' && draft.annualEnabled && (
                      <label className="block">
                        <FieldLabel>Precio anual (US$)</FieldLabel>
                        <input className={inputClass} inputMode="decimal" value={draft.annual} onChange={(e) => update('annual', e.target.value)} />
                      </label>
                    )}
                    <label className="block">
                      <FieldLabel>Incluye todo lo de</FieldLabel>
                      <select className={inputClass} value={draft.includes} onChange={(e) => update('includes', e.target.value)}>
                        <option value="">Ninguno</option>
                        {baseOptions.map((plan) => <option key={plan.code} value={plan.code}>{plan.name}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <FieldLabel>Cupos de la cuenta</FieldLabel>
                      <input className={inputClass} inputMode="numeric" value={draft.seats} onChange={(e) => update('seats', e.target.value)} />
                    </label>
                    {draft.accountType === 'persona' && (
                      <label className="block">
                        <FieldLabel>Actividades personales al mes</FieldLabel>
                        <input className={inputClass} inputMode="numeric" placeholder="Vacío = sin límite" value={draft.limit} onChange={(e) => update('limit', e.target.value)} />
                      </label>
                    )}
                    <label className="block md:col-span-2">
                      <FieldLabel>Lo que se muestra en la tarjeta (una función por línea)</FieldLabel>
                      <textarea className={`${inputClass} min-h-40 py-3`} value={draft.features} onChange={(e) => update('features', e.target.value)} />
                    </label>
                  </div>
      
                  {Object.keys(draft.flags).length > 0 && (
                    <div className="mt-8">
                      <FieldLabel>Funciones del plan (cambian lo que la cuenta puede usar)</FieldLabel>
                      <ul className="mt-2 divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
                        {Object.keys(draft.flags).sort().map((key) => (
                          <li key={key} className="flex items-center justify-between gap-3 px-4 py-3">
                            <span className="text-sm text-[var(--ax-text)]">{flagLabels[key] ?? key}</span>
                            <div className="flex shrink-0 gap-2">
                              <Segment active={draft.flags[key]} label="Sí" onClick={() => update('flags', { ...draft.flags, [key]: true })} />
                              <Segment active={!draft.flags[key]} label="No" onClick={() => update('flags', { ...draft.flags, [key]: false })} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
      
                  {Object.keys(draft.limits).length > 0 && (
                    <div className="mt-8">
                      <FieldLabel>Límites del plan (vacío = sin límite)</FieldLabel>
                      <div className="mt-2 grid gap-4 md:grid-cols-2">
                        {Object.keys(draft.limits).sort().map((key) => (
                          <label key={key} className="block">
                            <span className="mb-1.5 block text-xs text-[var(--ax-text-secondary)]">{limitLabels[key] ?? key}</span>
                            <input className={inputClass} inputMode="numeric" placeholder="Sin límite" value={draft.limits[key]} onChange={(e) => update('limits', { ...draft.limits, [key]: e.target.value })} />
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
      
                  <div className="mt-8 flex justify-end gap-3">
                    <Button variant="secondary" onClick={() => setDraft(null)}>Cerrar</Button>
                    <Button variant="primary" onClick={() => void save()} disabled={saving}>
                      {saving ? 'Guardando…' : 'Guardar cambios'}
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card>
                  <p className="text-sm text-[var(--ax-muted)]">Elige un plan del catálogo para editarlo.</p>
                </Card>
              )}
    </>
  )
}
