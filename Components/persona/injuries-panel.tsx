'use client'

import { CheckCircle2, ChevronDown, ChevronUp, HeartPulse, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'

type Status = 'activa' | 'en_recuperacion' | 'de_alta'
type Injury = {
  id: string
  name: string
  description: string
  diagnosis_path: string | null
  recovery: string
  discharge_path: string | null
  status: Status
  created_at: string
}

const statusLabels: Record<Status, string> = { activa: 'Activa', en_recuperacion: 'En recuperación', de_alta: 'De alta' }
// Una lesión nueva empieza en recuperación. El atleta solo cambia entre recuperación y alta.
const statusChoices: Status[] = ['en_recuperacion', 'de_alta']
const maxFileBytes = 10 * 1024 * 1024
const acceptedFiles = 'application/pdf,image/jpeg,image/png'

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Historial de lesiones del atleta. Sin límite por plan.
// Obligatorias: nombre, descripción y recuperación. Opcionales: diagnóstico médico y alta médica.
// Historial de lesiones del atleta (sección de Carga y salud).
export function InjuriesPanel() {
  const [injuries, setInjuries] = useState<Injury[]>([])
  const [userId, setUserId] = useState('')
  const [form, setForm] = useState({ name: '', description: '', recovery: '', status: 'en_recuperacion' as Status })
  const [diagnosis, setDiagnosis] = useState<File | null>(null)
  const [discharge, setDischarge] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [statusOpenFor, setStatusOpenFor] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    if (!supabase) return
    const { data } = await supabase.auth.getUser()
    if (!data.user) return
    setUserId(data.user.id)
    const { data: rows, error: loadError } = await supabase
      .from('athlete_injuries')
      .select('id, name, description, diagnosis_path, recovery, discharge_path, status, created_at')
      .eq('athlete_id', data.user.id)
      .order('created_at', { ascending: false })
    if (loadError) setError(loadError.message)
    else setInjuries((rows ?? []) as Injury[])
  }

  useEffect(() => { void load() }, [])

  function fileProblem(file: File | null) {
    if (!file) return ''
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) return 'Solo se aceptan PDF, JPG o PNG.'
    if (file.size > maxFileBytes) return 'Cada archivo puede pesar hasta 10 MB.'
    return ''
  }

  function validate() {
    if (!form.name.trim()) return 'Escribe el nombre de la lesión.'
    if (!form.description.trim()) return 'Describe la lesión.'
    if (!form.recovery.trim()) return 'Describe la recuperación.'
    return fileProblem(diagnosis) || fileProblem(discharge)
  }

  async function uploadDocument(id: string, file: File, kind: 'diagnosis' | 'discharge') {
    const safeName = file.name.replace(/[^\w.-]/g, '_')
    const path = `${userId}/${id}/${kind}-${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase!.storage.from('health-documents').upload(path, file)
    if (uploadError) throw new Error(uploadError.message)
    return path
  }

  async function save() {
    const problem = validate()
    if (problem) return setError(problem)
    if (!supabase || !userId) return setError('Inicia sesión para guardar tu historial.')
    setSaving(true)
    setError('')
    setMessage('')
    const id = crypto.randomUUID()
    try {
      const diagnosisPath = diagnosis ? await uploadDocument(id, diagnosis, 'diagnosis') : null
      const dischargePath = discharge ? await uploadDocument(id, discharge, 'discharge') : null
      const { error: insertError } = await supabase.from('athlete_injuries').insert({
        id,
        athlete_id: userId,
        name: form.name.trim(),
        description: form.description.trim(),
        recovery: form.recovery.trim(),
        status: form.status,
        diagnosis_path: diagnosisPath,
        discharge_path: dischargePath,
      })
      if (insertError) throw new Error(insertError.message)
      setForm({ name: '', description: '', recovery: '', status: 'en_recuperacion' })
      setDiagnosis(null)
      setDischarge(null)
      setMessage('Lesión guardada.')
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'No se pudo guardar la lesión.')
    } finally {
      setSaving(false)
    }
  }

  // Cambia el estado de una lesión al momento. Si falla, vuelve al anterior.
  async function changeStatus(id: string, status: Status) {
    if (!supabase) return
    const previous = injuries.find((i) => i.id === id)?.status
    setInjuries((current) => current.map((i) => (i.id === id ? { ...i, status } : i)))
    const { error: updateError } = await supabase.from('athlete_injuries').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (updateError) {
      setError(updateError.message)
      if (previous) setInjuries((current) => current.map((i) => (i.id === id ? { ...i, status: previous } : i)))
    }
  }

  async function openDocument(path: string) {
    if (!supabase) return
    const { data, error: signError } = await supabase.storage.from('health-documents').createSignedUrl(path, 60)
    if (signError || !data) return setError('No se pudo abrir el documento.')
    window.open(data.signedUrl, '_blank', 'noopener')
  }

  return (
    <div className="grid gap-4">
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}
      {message && <Notice tone="success" icon={CheckCircle2}>{message}</Notice>}

      <Card>
        <button type="button" aria-expanded={registerOpen} onClick={() => setRegisterOpen((open) => !open)} className="flex w-full cursor-pointer items-center justify-between gap-3 text-left">
          <CardHeader id="registrar" title="Registrar lesión" subtitle="Nombre, descripción y recuperación son obligatorios. El diagnóstico y el alta médica son opcionales." />
          {registerOpen ? <ChevronUp size={18} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" /> : <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />}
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
            <textarea className={inputClass} rows={3} value={form.description} placeholder="Qué pasó, dónde y cuándo" onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <label className="block">
            <FieldLabel>Diagnóstico médico (opcional)</FieldLabel>
            <input className={inputClass} type="file" accept={acceptedFiles} onChange={(e) => setDiagnosis(e.target.files?.[0] ?? null)} />
            <span className="mt-1 block text-xs text-[var(--ax-muted)]">PDF o imagen, máximo 10 MB.</span>
          </label>
          <label className="block">
            <FieldLabel>Recuperación *</FieldLabel>
            <textarea className={inputClass} rows={3} value={form.recovery} placeholder="Qué tratamiento sigues y cómo vas" onChange={(e) => setForm({ ...form, recovery: e.target.value })} />
          </label>
          <label className="block">
            <FieldLabel>Alta médica (opcional)</FieldLabel>
            <input className={inputClass} type="file" accept={acceptedFiles} onChange={(e) => setDischarge(e.target.files?.[0] ?? null)} />
            <span className="mt-1 block text-xs text-[var(--ax-muted)]">PDF o imagen, máximo 10 MB.</span>
          </label>
          <div className="flex justify-end">
            <Button variant="primary" disabled={saving} onClick={() => void save()}>{saving ? 'Guardando…' : 'Guardar lesión'}</Button>
          </div>
        </div>
        </div>
        </div>
      </Card>

      <Card>
        <CardHeader id="historial" title="Mi historial" subtitle={injuries.length ? `${injuries.length} registradas` : undefined} />
        {injuries.length === 0 ? (
          <div className="mt-4"><EmptyState icon={HeartPulse} title="Sin lesiones registradas" description="Cuando registres una lesión, aparecerá aquí." /></div>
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
                <p className="mt-2 text-sm text-[var(--ax-text-secondary)]"><span className="font-semibold">Recuperación:</span> {injury.recovery}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="secondary" aria-expanded={statusOpenFor === injury.id} onClick={() => setStatusOpenFor(statusOpenFor === injury.id ? null : injury.id)}>Cambiar estado</Button>
                  {statusOpenFor === injury.id && (
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Estado de la lesión">
                      {statusChoices.map((key) => (
                        <Segment key={key} active={injury.status === key} label={statusLabels[key]} onClick={() => void changeStatus(injury.id, key)} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {injury.diagnosis_path && <Button variant="secondary" onClick={() => void openDocument(injury.diagnosis_path!)}>Ver diagnóstico</Button>}
                  {injury.discharge_path && <Button variant="secondary" onClick={() => void openDocument(injury.discharge_path!)}>Ver alta médica</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
