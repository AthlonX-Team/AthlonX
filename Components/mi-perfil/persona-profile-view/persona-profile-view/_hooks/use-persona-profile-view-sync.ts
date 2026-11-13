import { useEffect } from 'react';
import { supabase } from '../../../../../lib/supabase';
import type { PersonaprofileviewVm } from './persona-profile-view-vm';

// Efectos de persona-profile-view: sincronizan con el estado y con los datos.
export function usePersonaprofileviewSync(vm: PersonaprofileviewVm) {
  const { setShareInjuries } = vm
  // Historial de lesiones: el cuerpo técnico lo ve solo si el atleta lo comparte. Se apaga solo al salir del equipo (se revisa la membresía).
    useEffect(() => {
      if (!supabase) return
      void (async () => {
        const { data } = await supabase.auth.getUser()
        if (!data.user) return
        const { data: row } = await supabase.from('athlete_health_settings').select('share_injuries').eq('user_id', data.user.id).maybeSingle()
        setShareInjuries(Boolean(row?.share_injuries))
      })()
    }, [])
}
