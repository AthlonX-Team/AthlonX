import { useEffect } from 'react';
import { supabase } from '../../../../../../lib/supabase';
import { loadAccountPlan, planFlag } from '../../../../../../lib/account-plans';
import { googleMessages } from '../../../utils';
import type { ConnectionssectionVm } from './use-connections-section-state';

// Efectos de connections-section: sincronizan con el estado y con los datos.
export function useConnectionssectionSync(vm: ConnectionssectionVm) {
  const { accountType, accountId, setChannel, setSyncAllowed, google, setGoogleNotice, setReminderDefaults, setUnlimitedReminders, loadGoogle } = vm
  // Mensaje al volver de Google (?google=conectado | cancelado | error&motivo=…).
    useEffect(() => {
      const params = new URLSearchParams(window.location.search)
      const result = params.get('google')
      if (!result) return
      setGoogleNotice(googleMessages[result] ?? { tone: 'danger', text: `No se pudo conectar Google Calendar. ${params.get('motivo') ?? ''}`.trim() })
      params.delete('google')
      params.delete('motivo')
      window.history.replaceState(null, '', `${window.location.pathname}${params.size ? `?${params}` : ''}`)
    }, [])
  
  useEffect(() => {
      let active = true
      async function load() {
        if (!supabase) return
        const { data } = await supabase.auth.getUser()
        if (!data.user) return
        const [{ data: prefs }, plan] = await Promise.all([
          supabase.from('account_preferences').select('notification_channel, reminder_defaults').eq('user_id', data.user.id).maybeSingle(),
          loadAccountPlan(accountType, accountId ?? data.user.id).catch(() => null),
        ])
        if (!active) return
        if (prefs?.notification_channel === 'app_email') setChannel('app_email')
        setReminderDefaults((prefs?.reminder_defaults ?? {}) as Record<string, number[]>)
        setUnlimitedReminders(plan !== null && (plan as { personal_activity_monthly_limit?: number | null }).personal_activity_monthly_limit === null)
        setSyncAllowed(planFlag(plan, accountType === 'persona' ? 'calendario_pro' : 'sincronizacion'))
        await loadGoogle()
      }
      void load()
      return () => { active = false }
    }, [accountType, accountId])
}
