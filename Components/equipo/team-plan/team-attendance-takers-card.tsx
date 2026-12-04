'use client'

import { Info } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Avatar, Badge, Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { Card } from '../../mi-perfil/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'

type Taker = { id: string; user_id: string; name: string; avatar: string | null; division_id: string | null; division_name: string | null; granted_by: string; created_at: string }
type TakersData = { can_grant: boolean; pro: boolean; takers: Taker[] }

const day = (iso: string) => new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' }).format(new Date(iso))

// Mi perfil · Equipos y roles: quién puede pasar lista además de la cuenta del equipo, los directivos y los entrenadores.
// El permiso lo dan la cuenta del equipo, los directivos y los entrenadores (Equipo Pro); la base vuelve a comprobarlo todo.
export function TeamAttendanceTakersCard({
  teamId,
  members,
  alwaysCan,
  divisions,
}: {
  teamId: string
  members: Array<{ userId: string; fullName: string; roleLabel: string }>
  // Directivos y entrenadores: ya pueden por su rol, así que no se ofrecen en la lista; se muestran para que se entienda.
  alwaysCan: Array<{ userId: string; fullName: string; roleLabel: string }>
  divisions: Array<{ id: string; name: string }>
}) {
  const [data, setData] = useState<TakersData | null>(null)
  const [person, setPerson] = useState('')
  const [division, setDivision] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    const { data: result, error: loadError } = await supabase.rpc('team_attendance_takers_list', { p_team: teamId })
    // Sin acceso (por ejemplo, un atleta sin permiso) la tarjeta no se muestra.
    setData(loadError ? null : (result as TakersData))
  }, [teamId])

  useEffect(() => {
    void load()
  }, [load])

  if (!data) return null
  // No se ofrece a quien ya tiene el permiso para todo el equipo.
  const candidates = members.filter((member) => !data.takers.some((taker) => taker.user_id === member.userId && !taker.division_id))

  async function grant() {
    if (!supabase || !person) return
    const { error: grantError } = await supabase.rpc('team_grant_attendance', { p_team: teamId, p_user: person, p_division: division || null })
    if (grantError) return setError(grantError.message)
    setPerson('')
    setDivision('')
    setError('')
    await load()
  }
  async function revoke(id: string) {
    if (!supabase) return
    const { error: revokeError } = await supabase.rpc('team_revoke_attendance', { p_id: id })
    if (revokeError) return setError(revokeError.message)
    setError('')
    await load()
  }

  return (
    <Card title="Toma de asistencia" description="Quién puede pasar lista en los eventos del equipo. Siempre pueden la cuenta del equipo, los directivos y los entrenadores.">
      {!data.pro ? (
        <LockedFeature label="Pasar lista y dar permiso a otras personas del equipo" />
      ) : (
        <>
          {alwaysCan.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] text-[var(--ax-muted)]">Ya pueden por su rol:</span>
              {alwaysCan.map((person) => (
                <Badge key={person.userId} dot={false}>
                  {person.fullName} · {person.roleLabel}
                </Badge>
              ))}
            </div>
          )}
          {data.takers.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Nadie más tiene el permiso todavía.</p>}
          {data.takers.map((taker) => (
            <div key={taker.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--ax-line)] pt-3">
              <Avatar name={taker.name} src={taker.avatar} size={36} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{taker.name}</span>
                <span className="block truncate text-xs text-[var(--ax-muted)]">
                  Dado por {taker.granted_by} · {day(taker.created_at)}
                </span>
              </span>
              <Badge tone={taker.division_id ? 'neutral' : 'success'} dot={false}>
                {taker.division_name ?? 'Todo el equipo'}
              </Badge>
              {data.can_grant && (
                <Button size="sm" variant="secondary" onClick={() => void revoke(taker.id)}>
                  Quitar
                </Button>
              )}
            </div>
          ))}
          {data.can_grant && candidates.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todas las personas del equipo ya pueden pasar lista.</p>}
          {data.can_grant && candidates.length > 0 && (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
              <label className="block flex-1">
                <FieldLabel>Dar permiso a</FieldLabel>
                <select className={inputClass} value={person} onChange={(event) => setPerson(event.target.value)}>
                  <option value="">Elige una persona del equipo</option>
                  {candidates.map((member) => (
                    <option key={member.userId} value={member.userId}>
                      {member.fullName} · {member.roleLabel}
                    </option>
                  ))}
                </select>
              </label>
              {divisions.length > 1 && (
                <label className="block sm:w-56">
                  <FieldLabel>Alcance</FieldLabel>
                  <select className={inputClass} value={division} onChange={(event) => setDivision(event.target.value)}>
                    <option value="">Todo el equipo</option>
                    {divisions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <Button variant="primary" disabled={!person} onClick={() => void grant()}>
                Dar permiso
              </Button>
            </div>
          )}
          <p className="text-xs text-[var(--ax-muted)]">Quien recibe el permiso pasa lista dentro del plazo (desde 1 hora antes hasta 2 días después del evento). No puede darlo a otros.</p>
        </>
      )}
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
    </Card>
  )
}
