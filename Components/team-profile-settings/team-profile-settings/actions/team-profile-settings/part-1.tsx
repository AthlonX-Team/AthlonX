'use client'

import { supabase } from '../../../../../lib/supabase';
import { TeamForm } from '../../../types';
import type { useTeamprofilesettingsState } from '../../_hooks/use-team-profile-settings-state';

export function createTeamprofilesettingsPart1(ctx: ReturnType<typeof useTeamprofilesettingsState>) {
  const { teamId, form, setForm, setSaving, setMessage } = ctx

  function updateField<K extends keyof TeamForm>(field: K, value: TeamForm[K]) {
      setForm((current) => ({ ...current, [field]: value }))
      setMessage('')
    }
  async function saveProfile() {
      if (!supabase || !teamId) {
        setMessage('No se encontró un equipo activo para guardar los cambios.')
        return
      }
  
      if (!form.name.trim()) {
        setMessage('El nombre del equipo es obligatorio.')
        return
      }
  
      setSaving(true)
      setMessage('')
  
      const { error } = await supabase.rpc('update_team_profile', {
        p_team_id: teamId,
        p_name: form.name.trim(),
        p_description: form.description.trim() || null,
        p_logo_url: form.logo_url.trim() || null,
        p_country: form.country.trim() || null,
        p_city: form.city.trim() || null,
        p_contact_email: form.contact_email.trim() || null,
        p_contact_phone: form.contact_phone.trim() || null,
        p_website_url: form.website_url.trim() || null,
        p_handle: form.handle.trim() || null,
        p_discipline_id: form.discipline_id || null,
        p_is_public: form.is_public,
      })
  
      setSaving(false)
  
      if (error) {
        setMessage(error.message)
        return
      }
  
      setMessage('La información del equipo se guardó correctamente.')
      window.dispatchEvent(
        new CustomEvent('athlonx-team-profile-updated', {
          detail: { teamId, name: form.name.trim(), city: form.city.trim() },
        }),
      )
    }

  return {
    updateField,
    saveProfile,
  }
}
