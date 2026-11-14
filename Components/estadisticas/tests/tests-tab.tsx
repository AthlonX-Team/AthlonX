'use client'

import { useState } from 'react'
import { Activity, Info } from 'lucide-react'
import { Badge, Button, Card, CardHeader, EmptyState, Notice } from '../../mi-equipo/ui'
import type { StatTest } from '../../../lib/stat-scoring'
import { TestForm } from './test-form'
import { useStatTests, type StatTestInput } from './use-stat-tests'

// Pestaña de tests: el entrenador y el staff crean, editan y eliminan los tests propios del equipo.
export function TestsTab({ teamId, canManage }: { teamId: string; canManage: boolean }) {
  const catalog = useStatTests(teamId)
  const [editing, setEditing] = useState<StatTest | 'new' | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [actionError, setActionError] = useState('')

  async function handleSave(input: StatTestInput) {
    const id = editing && editing !== 'new' ? editing.id : null
    const failure = await catalog.save(input, id)
    if (!failure) setEditing(null)
    return failure
  }

  async function handleDelete(id: string) {
    const failure = await catalog.remove(id)
    setConfirmId(null)
    setActionError(failure)
  }

  if (catalog.loading) return <p className="text-sm text-[var(--ax-muted)]">Cargando tests…</p>
  if (catalog.error) return <p role="alert" className="text-sm text-[var(--ax-danger-text)]">{catalog.error}</p>

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-[var(--ax-muted)]">Los tests generales son de la plataforma. Los propios los administra el cuerpo técnico.</p>
        {canManage && (
          <Button variant="primary" onClick={() => setEditing(editing === 'new' ? null : 'new')}>
            Nuevo test
          </Button>
        )}
      </div>
      {actionError && (
        <Notice tone="danger" icon={Info}>
          {actionError}
        </Notice>
      )}
      {editing !== null && canManage && (
        <Card labelledBy="form-test">
          <CardHeader id="form-test" title={editing === 'new' ? 'Nuevo test' : 'Editar test'} />
          <div className="mt-4">
            <TestForm initial={editing === 'new' ? null : editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          </div>
        </Card>
      )}
      {catalog.tests.length === 0 ? (
        <EmptyState icon={Activity} title="Sin tests" description="Crea el primer test para armar la ficha técnica." />
      ) : (
        <ul className="divide-y divide-[var(--ax-line)] rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
          {catalog.tests.map((test) => {
            const own = test.team_id !== null
            return (
              <li key={test.id} className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">{test.nombre}</p>
                    <p className="text-sm text-[var(--ax-muted)]">{`${test.atributo} · ${test.unidad} · mejor si es ${test.mejor_si} · ${test.deporte}`}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={own ? 'success' : 'neutral'}>{own ? 'Propio' : 'Plataforma'}</Badge>
                    {own && canManage && (
                      <>
                        <Button variant="ghost" onClick={() => setEditing(test)}>
                          Editar
                        </Button>
                        <Button variant="danger" onClick={() => setConfirmId(test.id)}>
                          Eliminar
                        </Button>
                      </>
                    )}
                  </div>
                </div>
                {confirmId === test.id && (
                  <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ax-danger-line)] p-3 text-sm">
                    <span>¿Eliminar este test? Se borran sus resultados en las fichas.</span>
                    <Button variant="danger" onClick={() => void handleDelete(test.id)}>
                      Sí, eliminar
                    </Button>
                    <Button variant="ghost" onClick={() => setConfirmId(null)}>
                      No, conservar
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
