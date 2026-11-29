'use client'

import { CheckCircle2, ChevronDown, ChevronUp, HeartPulse, Info } from 'lucide-react'
import { Badge, Button, Card, CardHeader, EmptyState, FilePick, Notice, Segment, inputClass, textareaClass, FieldLabel } from '../../../../../mi-equipo/ui'
import { acceptedFiles, formatDate, statusChoices, statusLabels } from '../../../utils'
import type { InjuriespanelVm } from '../hooks/use-injuries-panel-state'

export function InjuriespanelBlock1({ vm }: { vm: InjuriespanelVm }) {
  const {
    injuries, form, setForm, diagnosis, setDiagnosis, discharge, setDischarge, saving, registerOpen, setRegisterOpen,
    statusOpenFor, setStatusOpenFor, error, message, save, changeStatus, openDocument,
  } = vm
  return (
    <>
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      {message && (
        <Notice tone="success" icon={CheckCircle2}>
          {message}
        </Notice>
      )}
      <Card>
        <button type="button" aria-expanded={registerOpen} onClick={() => setRegisterOpen((open) => !open)} className="flex w-full cursor-pointer items-center justify-between gap-3 text-left">
          <CardHeader id="registrar" title="Registrar lesión" subtitle="Nombre, descripción y recuperación son obligatorios. El diagnóstico y el alta médica son opcionales." />
          {registerOpen ? (
            <ChevronUp size={18} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
          ) : (
            <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
          )}
        </button>
        <div
          inert={!registerOpen}
          aria-hidden={!registerOpen}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${registerOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="mt-4 grid gap-4">
              <label className="block">
                <FieldLabel>Nombre de la lesión *</FieldLabel>
                <input className={inputClass} value={form.name} placeholder="Ej. Esguince de tobillo" onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Descripción de la lesión *</FieldLabel>
                <textarea className={textareaClass} rows={3} value={form.description} placeholder="Qué pasó, dónde y cuándo" onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Diagnóstico médico (opcional)</FieldLabel>
                <FilePick file={diagnosis} onChange={setDiagnosis} accept={acceptedFiles} label="Adjuntar diagnóstico" />
                <span className="mt-1 block text-xs text-[var(--ax-muted)]">PDF o imagen, máximo 5 MB.</span>
              </label>
              <label className="block">
                <FieldLabel>Recuperación *</FieldLabel>
                <textarea className={textareaClass} rows={3} value={form.recovery} placeholder="Qué tratamiento sigues y cómo vas" onChange={(e) => setForm({ ...form, recovery: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Alta médica (opcional)</FieldLabel>
                <FilePick file={discharge} onChange={setDischarge} accept={acceptedFiles} label="Adjuntar alta médica" />
                <span className="mt-1 block text-xs text-[var(--ax-muted)]">PDF o imagen, máximo 5 MB.</span>
              </label>
              <div className="flex justify-end">
                <Button variant="primary" disabled={saving} onClick={() => void save()}>
                  {saving ? 'Guardando…' : 'Guardar lesión'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
      <Card>
        <CardHeader id="historial" title="Mi historial" subtitle={injuries.length ? `${injuries.length} registradas` : undefined} />
        {injuries.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={HeartPulse} title="Sin lesiones registradas" description="Cuando registres una lesión, aparecerá aquí." />
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {injuries.map((injury) => (
              <li key={injury.id} className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-[var(--ax-text)]">{injury.name}</p>
                  <Badge tone={injury.status === 'de_alta' ? 'success' : 'warning'}>{statusLabels[injury.status]}</Badge>
                  <span className="text-xs text-[var(--ax-muted)]">{formatDate(injury.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-[var(--ax-text-secondary)]">{injury.description}</p>
                <p className="mt-2 text-sm text-[var(--ax-text-secondary)]">
                  <span className="font-semibold">Recuperación:</span> {injury.recovery}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="secondary" aria-expanded={statusOpenFor === injury.id} onClick={() => setStatusOpenFor(statusOpenFor === injury.id ? null : injury.id)}>
                    Cambiar estado
                  </Button>
                  {statusOpenFor === injury.id && (
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Estado de la lesión">
                      {statusChoices.map((key) => (
                        <Segment key={key} active={injury.status === key} label={statusLabels[key]} onClick={() => void changeStatus(injury.id, key)} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {injury.diagnosis_path && (
                    <Button variant="secondary" onClick={() => void openDocument(injury.diagnosis_path!)}>
                      Ver diagnóstico
                    </Button>
                  )}
                  {injury.discharge_path && (
                    <Button variant="secondary" onClick={() => void openDocument(injury.discharge_path!)}>
                      Ver alta médica
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
