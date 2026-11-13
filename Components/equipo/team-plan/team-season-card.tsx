'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { Card } from '../../mi-perfil/ui'
import { TeamUsage } from './types'

export function TeamSeasonCard({ teamId, canEdit }: { teamId: string; canEdit: boolean }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.rpc('platform_team_usage', { p_team: teamId }).then(({ data }) => {
      const season = (data as TeamUsage | null)?.season
      if (season) {
        setStart(season.starts_on)
        setEnd(season.ends_on)
      }
    })
  }, [teamId])

  async function save() {
    if (!supabase) return
    const { error } = await supabase.rpc('team_set_season', { p_team: teamId, p_start: start, p_end: end })
    setMessage(error ? { tone: 'danger', text: error.message } : { tone: 'success', text: 'Temporada guardada.' })
  }

  return (
    <Card title="Temporada" description="Define el inicio y el fin de la temporada. Se usa en Estadísticas y Finanzas.">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <FieldLabel>Inicio</FieldLabel>
          <input type="date" className={inputClass} value={start} disabled={!canEdit} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="block">
          <FieldLabel>Fin</FieldLabel>
          <input type="date" className={inputClass} value={end} disabled={!canEdit} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      {canEdit && (
        <div>
          <Button variant="secondary" onClick={() => void save()}>
            Guardar temporada
          </Button>
        </div>
      )}
      {message && (
        <Notice tone={message.tone} icon={Info}>
          {message.text}
        </Notice>
      )}
    </Card>
  )
}

// Mi equipo: límites del plan (divisiones, jugadores por división y cuerpo técnico).
