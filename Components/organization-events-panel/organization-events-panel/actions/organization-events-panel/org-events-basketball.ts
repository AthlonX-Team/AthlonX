import { supabase } from '../../../../../lib/supabase';
import { validateBasketballSettings } from '../../../../../lib/basketball';

type BasketballEventArgs = {
  name: string
  startDate: string
  organizationId: string
  sourceTeamId: string
  isQuick: boolean
  halfDuration: string
  intervalDuration: string
  overtimeDuration: string
  opensAt: string
  closesAt: string
  location: string
  setMessage: (value: string) => void
  setCreatedTournament: (value: unknown) => void
  setLoading: (value: boolean) => void
  onCreated?: () => void
  push: (href: string) => void
}

// Torneo 3x3: valida la configuración de reloj y crea el torneo con su RPC dedicada.
export async function createBasketballEvent(args: BasketballEventArgs) {
  const { name, startDate, organizationId, sourceTeamId, isQuick, halfDuration, intervalDuration, overtimeDuration, opensAt, closesAt, location } = args
  const { setMessage, setCreatedTournament, setLoading, onCreated, push } = args
  if (!supabase) return
  const settings = {
    period_minutes: Number(halfDuration),
    interval_minutes: Number(intervalDuration),
    overtime_minutes: Number(overtimeDuration),
    opens_at: opensAt,
    closes_at: closesAt,
    venue: location,
  }
  const issue = !intervalDuration.trim() ? 'Completa el intervalo entre partidos.' : validateBasketballSettings(settings)
  if (issue) return setMessage(issue)
  setLoading(true)
  try {
    const { data, error } = await supabase.rpc('create_basketball_tournament', {
      p_values: {
        name: name.trim(),
        start_date: startDate,
        end_date: startDate,
        organization_id: organizationId || null,
        organizer_team_id: sourceTeamId || null,
        is_quick: isQuick,
      },
      p_settings: settings,
    })
    if (error) throw error
    setCreatedTournament(data)
    setMessage('Torneo 3x3 creado. Abriendo su configuración…')
    onCreated?.()
    push(`/torneos/ver/${data.id}?editar=1`)
  } catch (e) {
    setMessage((e as Error).message || 'No se pudo crear el torneo.')
  } finally {
    setLoading(false)
  }
}
