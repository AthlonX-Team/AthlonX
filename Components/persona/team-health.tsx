'use client'

import { HeartPulse, Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { AccountContext } from '../../lib/account-contexts/types'
import { supabase } from '../../lib/supabase'
import { abrirDocumentoSalud } from '../../lib/file-upload'
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment } from '../mi-equipo/ui'

type PlayerHealth = { athlete_id: string; name: string; shared: boolean; injuries: number; availability: 'disponible' | 'limitado' | 'no_disponible' }
type Injury = { id: string; name: string; description: string; recovery: string; status: string; diagnosis_path: string | null; discharge_path: string | null; created_at: string }

const availabilityLabels: Record<PlayerHealth['availability'], string> = { disponible: 'Disponible', limitado: 'Limitado', no_disponible: 'No disponible' }
const availabilityTone: Record<PlayerHealth['availability'], 'success' | 'warning' | 'danger'> = { disponible: 'success', limitado: 'warning', no_disponible: 'danger' }

// Lesiones del equipo, para el cuerpo técnico (entrenador, owner y staff con cargo).
// Solo se ve el historial de quien lo comparte. Cada consulta de documento queda registrada.
export function TeamHealth({ teams }: { teams: AccountContext[] }) {
  const [teamId, setTeamId] = useState(teams[0]?.teamId ?? '')
  const [players, setPlayers] = useState<PlayerHealth[]>([])
  const [openPlayer, setOpenPlayer] = useState<string | null>(null)
  const [injuries, setInjuries] = useState<Injury[]>([])
  const [error, setError] = useState('')

  async function loadPlayers(id: string) {
    if (!supabase || !id) return
    const { data, error: loadError } = await supabase.rpc('team_players_health', { p_team: id })
    if (loadError) return setError(loadError.message)
    setPlayers((data ?? []) as PlayerHealth[])
  }

  useEffect(() => {
    setOpenPlayer(null)
    setInjuries([])
    void loadPlayers(teamId)
  }, [teamId])

  async function setAvailability(athleteId: string, status: PlayerHealth['availability']) {
    if (!supabase) return
    const { error: saveError } = await supabase.rpc('set_athlete_availability', { p_team: teamId, p_athlete: athleteId, p_status: status })
    if (saveError) return setError(saveError.message)
    setPlayers((current) => current.map((p) => (p.athlete_id === athleteId ? { ...p, availability: status } : p)))
  }

  async function openHistory(athleteId: string) {
    if (!supabase) return
    setOpenPlayer(athleteId)
    const { data, error: loadError } = await supabase
      .from('athlete_injuries')
      .select('id, name, description, recovery, status, diagnosis_path, discharge_path, created_at')
      .eq('athlete_id', athleteId)
      .order('created_at', { ascending: false })
    if (loadError) return setError(loadError.message)
    setInjuries((data ?? []) as Injury[])
  }

  // La ruta del servidor comprueba el permiso y deja registrada la consulta.
  async function openDocument(path: string) {
    try {
      await abrirDocumentoSalud(path)
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo abrir el documento.')
    }
  }

  if (teams.length === 0)
    return (
      <Card>
        <EmptyState icon={HeartPulse} title="Sin equipos" description="Aquí aparecen los jugadores de los equipos donde formas parte del cuerpo técnico." />
      </Card>
    )

  return (
    <div className="grid gap-4">
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      <div className="flex flex-wrap gap-2">
        {teams.map((t) => (
          <Segment key={t.teamId} active={t.teamId === teamId} label={t.name} onClick={() => setTeamId(t.teamId as string)} />
        ))}
      </div>

      <Card>
        <CardHeader id="jugadores" title="Jugadores" subtitle="La disponibilidad la define el cuerpo técnico. El historial solo se ve si el jugador lo comparte." />
        {players.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={HeartPulse} title="Sin jugadores activos" description="Aparecen cuando el equipo tiene atletas activos." />
          </div>
        ) : (
          <ul className="mt-4 grid gap-3">
            {players.map((p) => (
              <li key={p.athlete_id} className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="min-w-0 flex-1 text-sm font-semibold text-[var(--ax-text)]">{p.name}</span>
                  <Badge tone={availabilityTone[p.availability]}>{availabilityLabels[p.availability]}</Badge>
                  {p.shared ? <Badge tone="success">Historial compartido</Badge> : <Badge tone="neutral">No compartido</Badge>}
                  {p.shared && <span className="text-xs text-[var(--ax-muted)]">{p.injuries} activa(s)</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(['disponible', 'limitado', 'no_disponible'] as const).map((s) => (
                    <Segment key={s} active={p.availability === s} label={availabilityLabels[s]} onClick={() => void setAvailability(p.athlete_id, s)} />
                  ))}
                  {p.shared && (
                    <Button variant="secondary" onClick={() => void openHistory(p.athlete_id)}>
                      Ver historial
                    </Button>
                  )}
                </div>
                {openPlayer === p.athlete_id && (
                  <ul className="mt-4 grid gap-3">
                    {injuries.length === 0 && <li className="text-sm text-[var(--ax-muted)]">Sin lesiones registradas.</li>}
                    {injuries.map((i) => (
                      <li key={i.id} className="rounded-[12px] border border-[var(--ax-line)] p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--ax-text)]">{i.name}</span>
                          <Badge tone={i.status === 'de_alta' ? 'success' : 'warning'}>{i.status === 'de_alta' ? 'De alta' : i.status === 'activa' ? 'Activa' : 'En recuperación'}</Badge>
                        </div>
                        <p className="mt-2 text-sm text-[var(--ax-text-secondary)]">{i.description}</p>
                        <p className="mt-1 text-sm text-[var(--ax-text-secondary)]">
                          <span className="font-semibold">Recuperación:</span> {i.recovery}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {i.diagnosis_path && (
                            <Button variant="secondary" onClick={() => void openDocument(i.diagnosis_path!)}>
                              Ver diagnóstico
                            </Button>
                          )}
                          {i.discharge_path && (
                            <Button variant="secondary" onClick={() => void openDocument(i.discharge_path!)}>
                              Ver alta médica
                            </Button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
