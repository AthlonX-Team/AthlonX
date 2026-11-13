import { useEffect } from 'react'
import { supabase } from '../../../../../../lib/supabase'
import { Attendance } from '../../../utils'
import type { OrgteamsviewVm } from './use-org-teams-view-state'

// Efectos de org-teams-view: sincronizan con el estado y con los datos.
export function useOrgteamsviewSync(vm: OrgteamsviewVm) {
  const { organization, setAttendance, disciplines, setDisciplines, setLogoUrl, attendanceOn, loadTeams } = vm
  useEffect(() => {
    if (!supabase || !organization) return
    void loadTeams()
    supabase
      .from('disciplines')
      .select('id, name')
      .eq('is_active', true)
      .order('name')
      .then(({ data }) => {
        setDisciplines(((data ?? []) as Array<{ id: string; name: string }>).map((d) => ({ value: d.id, label: d.name })))
      })
    supabase
      .from('organizations')
      .select('logo_url')
      .eq('id', organization.id)
      .maybeSingle()
      .then(({ data }) => setLogoUrl((data?.logo_url as string | null) ?? null))
    // Se recarga al cambiar de organización.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organization?.id])

  useEffect(() => {
    if (!supabase || !organization || !attendanceOn) return
    supabase.rpc('org_team_attendance_summary', { p_org: organization.id }).then(({ data }) => setAttendance((data ?? []) as Attendance[]))
  }, [organization, attendanceOn])
}
