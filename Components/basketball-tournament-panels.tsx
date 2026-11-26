'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { basketballSchedule } from '../lib/basketball'
import { supabase } from '../lib/supabase'
import { BasketballDraw } from './basketball-draw'
import { BasketballGame } from './basketball-game'
import { Data, Run, Section, panel, secondary } from './basketball-panels-shared'

export function BasketballTournamentPanels({
  tournamentId,
  tournamentName,
  section,
  canManage,
  drawMode,
}: {
  tournamentId: string
  tournamentName: string
  section: Section
  canManage: boolean
  drawMode?: 'automatic' | 'manual'
}) {
  const [data, setData] = useState<Data | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const busy = useRef(false)
  const serial = useRef(0)
  const mounted = useRef(true)

  const load = useCallback(
    async () => {
      const seq = ++serial.current
      if (!supabase) {
        setError('La conexión de torneos no está disponible.')
        return false
      }
      try {
        const { data, error } = await supabase.rpc('get_basketball_tournament', { p_tournament_id: tournamentId })
        if (!mounted.current || seq !== serial.current) return false
        if (error) throw error
        setData(data as Data)
        setError('')
        return true
      } catch (e) {
        if (mounted.current && seq === serial.current) setError((e as Error).message || 'No se pudo actualizar el torneo.')
        return false
      }
    },
    [tournamentId]
  )

  useEffect(() => {
    mounted.current = true
    setData(null)
    void load()
    const timer = window.setInterval(() => {
      if (!document.hidden && !busy.current) void load()
    }, 10000)
    return () => {
      mounted.current = false
      serial.current++
      window.clearInterval(timer)
    }
  }, [load])

  const run: Run = async (name, args) => {
    if (!supabase || busy.current) return false
    busy.current = true
    serial.current++
    setPending(true)
    setMessage('')
    try {
      const { error } = await supabase.rpc(name, args)
      if (error) throw error
      const fresh = await load()
      if (fresh) setMessage('Cambios guardados.')
      return fresh
    } catch (e) {
      setMessage((e as Error).message || 'No se pudo guardar.')
      await load()
      return false
    } finally {
      busy.current = false
      if (mounted.current) setPending(false)
    }
  }

  if (!data)
    return (
      <div className={panel}>
        {error ? (
          <>
            <p role="alert" className="text-red-200">
              {error}
            </p>
            <button className={`${secondary} mt-4`} onClick={() => void load()}>
              Volver a intentar
            </button>
          </>
        ) : (
          <p className="text-slate-400">Cargando gestión 3x3…</p>
        )}
      </div>
    )

  const owner = canManage && data.can_manage
  // Partidos: también el staff con permiso de árbitro vigente (can_run_matches); llaves y configuración, solo el creador.
  const runsMatches = canManage && Boolean(data.can_run_matches ?? data.can_manage)
  // La configuración inválida se muestra en Información general; aquí solo se evita que rompa la vista.
  try {
    basketballSchedule(data.settings)
  } catch {
    /* Configuración inválida visible en Información general. */
  }

  return (
    <div className="space-y-5">
      {error && (
        <p role="alert" className="rounded-lg border border-red-400/30 p-4 text-sm text-red-200">
          {error} Los datos visibles pueden estar desactualizados.
        </p>
      )}
      {message && (
        <p role="status" aria-live="polite" className="rounded-lg border border-[#b4ff45]/30 p-4 text-sm text-slate-200">
          {message}
        </p>
      )}
      {section === 'llaves' && (
        <BasketballDraw data={data} owner={owner} pending={pending || Boolean(error)} run={run} tournamentId={tournamentId} mode={drawMode} />
      )}
      {section === 'partidos' && (
        <div className="space-y-5">
          <p className="text-sm leading-6 text-slate-400">
            Arco: línea de dos puntos que separa la zona interior de la exterior. Dentro del arco: 1 punto. Fuera del arco: 2 puntos. Tiro libre: 1 punto. Las faltas
            se registran manualmente y no generan sanciones automáticas.
          </p>
          {data.matches.map((m) => (
            <BasketballGame key={m.id} match={m} data={data} owner={runsMatches} pending={pending || Boolean(error)} run={run} />
          ))}
          {!data.matches.length && <p className="py-6 text-slate-400">Publica el cuadro desde Llaves para crear los partidos.</p>}
        </div>
      )}
    </div>
  )
}
