import { useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useLiveRefresh } from '../../../lib/live-refresh';
import type { AthleteVm } from './vm';
import type { AudienceOptions } from './types';

// Sincroniza el calendario con la base de datos y con los cambios en vivo.
export function useAthleteCalendarSync(vm: AthleteVm) {
  const { anchor, filter, isMgmt, loadAccount, loadFeed, loadUpcoming, setAudienceOptions, setFilter, setGoogleConnected, setPlantillasSesion, team, types, validFilters, view, visible } = vm
  useEffect(() => {
    void supabase?.rpc('google_calendar_status').then(({ data }) => setGoogleConnected(Boolean((data as { connected?: boolean } | null)?.connected)))
  }, [])

  useEffect(() => {
    if (!supabase || !team) return setAudienceOptions(null)
    void supabase.rpc('calendar_team_audience_options', { p_team: team.id }).then(({ data }) => {
      setAudienceOptions((data ?? null) as AudienceOptions | null)
    })
  }, [team?.id])

  useEffect(() => {
    void loadAccount()
  }, [])

  useEffect(() => {
    void loadUpcoming()
    // Se carga al entrar; las acciones que cambian eventos recargan el calendario visible.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    void loadFeed()
    // Recarga al cambiar de vista o de periodo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, anchor])

  useEffect(() => {
    if (filter !== 'todos' && filter !== 'equipos' && filter !== 'feriados' && !validFilters.includes(filter)) setFilter('todos')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [types, filter, isMgmt])

  useEffect(() => {
    void (async () => {
      if (!supabase || !team?.id) { setPlantillasSesion([]); return }
      const { data } = await supabase.from('team_training_templates').select('id, name, exercises').eq('team_id', team.id).order('created_at', { ascending: false })
      setPlantillasSesion((data ?? []) as Array<{ id: string; name: string; exercises: Array<{ name: string; detail: string }> }>)
    })()
  }, [team?.id])

  useLiveRefresh('calendar-live', [
    { table: 'personal_activities' },
    { table: 'team_calendar_events' },
    { table: 'organization_calendar_events' },
    { table: 'calendar_attendance' },
  ], () => {
    void loadFeed()
    void loadAccount()
  })
}
