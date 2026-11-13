'use client'

import { Megaphone, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AccountContext } from '../../lib/account-contexts/types'
import { loadAccountContexts } from '../../lib/account-contexts/utils'
import { AccountPlan, loadAccountPlan, planFlag } from '../../lib/account-plans'
import { supabase } from '../../lib/supabase'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, PageHeader, Segment, inputClass, FieldLabel } from '../mi-equipo/ui'
import { LockedFeature } from '../organizacion/plan-ui/locked-feature'
import { PersonaViewSwitcher } from '../persona-view-switcher'
import { PersonaShell } from './persona-ui'

// Anuncios (Pro): el entrenador publica para el equipo o una división. El atleta los ve y se registra la lectura.
import { useAnnouncementsPanel } from './use-announcements-panel'

export function AnnouncementsPanel() {
  const {
    teams,
    setTeams,
    teamId,
    setTeamId,
    role,
    setRole,
    plan,
    setPlan,
    userId,
    setUserId,
    items,
    setItems,
    views,
    setViews,
    divisions,
    setDivisions,
    form,
    setForm,
    error,
    setError,
    message,
    setMessage,
    isPro,
    isCoach,
    refresh,
    publish,
  } = useAnnouncementsPanel()
  return (
    <PersonaShell>
      <PersonaViewSwitcher active={role} />
      <PageHeader title="Anuncios" description={isCoach ? 'Comunicados para todo el equipo o para una división.' : 'Comunicados de tu equipo.'} />
      {!isPro && isCoach && <LockedFeature label="Publicar anuncios y comunicados al equipo" />}
      {error && (
        <Notice tone="danger" icon={Megaphone}>
          {error}
        </Notice>
      )}
      {message && (
        <Notice tone="success" icon={Megaphone}>
          {message}
        </Notice>
      )}
      {teams.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Equipo">
          {teams.map((t) => (
            <Segment
              key={t.id}
              active={t.teamId === teamId}
              label={t.name}
              onClick={() => {
                setTeamId(t.teamId as string)
                setRole(t.role === 'entrenador' ? 'entrenador' : 'atleta')
              }}
            />
          ))}
        </div>
      )}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        {isCoach && isPro && (
          <Card labelledBy="nuevo-anuncio">
            <CardHeader id="nuevo-anuncio" title="Nuevo anuncio" />
            <div className="mt-4 space-y-4">
              <label className="block">
                <FieldLabel>Título</FieldLabel>
                <input className={inputClass} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Cambio de horario del jueves" />
              </label>
              <label className="block">
                <FieldLabel>Mensaje</FieldLabel>
                <textarea className={`${inputClass} h-28 py-2`} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Para</FieldLabel>
                <select className={inputClass} value={form.division} onChange={(e) => setForm({ ...form, division: e.target.value })}>
                  <option value="">Todo el equipo</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="primary" icon={Send} onClick={() => void publish()}>
                Publicar anuncio
              </Button>
            </div>
          </Card>
        )}
        <Card labelledBy="publicados" className={isCoach && isPro ? '' : 'lg:col-span-2'}>
          <CardHeader id="publicados" title={isCoach ? 'Publicados' : 'Anuncios del equipo'} />
          {items.length === 0 ? (
            <div className="mt-4">
              <EmptyState icon={Megaphone} title="Sin anuncios" description={isCoach ? 'Los anuncios que publiques aparecerán aquí.' : 'Tu entrenador aún no ha publicado anuncios.'} />
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--ax-line)]">
              {items.map((a) => (
                <li key={a.id} className="space-y-1.5 py-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[var(--ax-text)]">{a.title}</p>
                    {isCoach && <Badge tone="neutral">{views[a.id] ?? 0} lecturas</Badge>}
                  </div>
                  <p className="text-xs text-[var(--ax-muted)]">
                    {a.division_id ? (divisions.find((d) => d.id === a.division_id)?.name ?? 'División') : 'Todo el equipo'} ·{' '}
                    {new Date(a.created_at).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })}
                  </p>
                  <p className="whitespace-pre-line text-sm text-[var(--ax-text-secondary)]">{a.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </PersonaShell>
  )
}
