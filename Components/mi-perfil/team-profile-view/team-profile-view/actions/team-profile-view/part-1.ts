import { supabase } from '../../../../../../lib/supabase';
import { applyTheme } from '../../../../../../lib/theme';
import { handlePattern } from '../../../../../../lib/mi-perfil/utils-2';
import { phoneError } from '../../../../../../lib/phone';
import type { Theme } from '../../../../../../lib/mi-perfil/types';
import { savePreferences } from '../../../../persona-profile-view/utils';
import { descriptionCharLimit, editableSections } from '../../../utils';
import type { useTeamprofileviewState } from '../../_hooks/use-team-profile-view-state';

export function createTeamprofileviewPart1(ctx: ReturnType<typeof useTeamprofileviewState>) {
  const { team, theme, onTheme, section, onSection, noticesEnabled, onNotices, onSaved, setEditing, setBusy, setSaveError, setNotice, visibilityStatus, preferenceStatus, name, setName, handle, setHandle, description, setDescription, city, setCity, country, setCountry, disciplineId, setDisciplineId, contactEmail, setContactEmail, contactPhone, setContactPhone, websiteUrl, setWebsiteUrl, isPublic, setIsPublic, logoUrl, setLogoUrl, setRoleEdit, pending, setPending, setMemberBusy, setMemberError, setBaseline, currentSnapshot } = ctx

  function startEdit() {
      if (!editableSections.includes(section)) onSection('identidad')
      setNotice(null)
      setSaveError('')
      setBaseline(currentSnapshot)
      setEditing(true)
    }
  function cancelEdit() {
      setName(team.name)
      setHandle(team.handle)
      setDescription(team.description)
      setCity(team.city)
      setCountry(team.country)
      setDisciplineId(team.disciplineId)
      setContactEmail(team.contactEmail)
      setContactPhone(team.contactPhone)
      setWebsiteUrl(team.websiteUrl)
      setLogoUrl(team.logoUrl)
      setSaveError('')
      setEditing(false)
    }
  // La RPC reescribe todos los campos del perfil del equipo.
    async function writeTeam(values: { name: string; handle: string; description: string; city: string; country: string; disciplineId: string; contactEmail: string; contactPhone: string; websiteUrl: string; isPublic: boolean }, logo: string = logoUrl): Promise<string> {
      if (!supabase) return 'Supabase no está configurado.'
      const { error } = await supabase.rpc('update_team_profile', {
        p_team_id: team.id,
        p_name: values.name.trim(),
        p_description: values.description.trim() || null,
        p_logo_url: logo || null,
        p_country: values.country.trim() || 'Panamá',
        p_city: values.city.trim() || null,
        p_contact_email: values.contactEmail.trim() || null,
        p_contact_phone: values.contactPhone.trim() || null,
        p_website_url: values.websiteUrl.trim() || null,
        p_handle: values.handle.trim() || null,
        p_discipline_id: values.disciplineId || null,
        p_is_public: values.isPublic,
      })
      return error?.message ?? ''
    }
  async function saveTeam(): Promise<string> {
      if (!name.trim()) return 'El nombre del equipo es obligatorio.'
      if (phoneError(contactPhone)) return phoneError(contactPhone)
      if (handle && !handlePattern.test(handle)) return 'El usuario público debe tener de 3 a 30 caracteres: minúsculas, números, puntos o guiones bajos.'
      if (description.length > descriptionCharLimit) return `La descripción no puede pasar de ${descriptionCharLimit} caracteres.`
      return writeTeam({ name, handle, description, city, country, disciplineId, contactEmail, contactPhone, websiteUrl, isPublic })
    }
  async function save(): Promise<string> {
      setBusy(true)
      setSaveError('')
      const failure = await saveTeam()
      setBusy(false)
      if (failure) {
        setSaveError(failure)
        return failure
      }
      setEditing(false)
      setNotice({ type: 'ok', text: 'Perfil del equipo actualizado.' })
      window.dispatchEvent(new CustomEvent('athlonx-profile-updated', { detail: { logo_url: logoUrl || null, kind: 'Equipo' } }))
      onSaved()
      return ''
    }
  // Visibilidad al momento: se envían los datos ya guardados del equipo con el nuevo valor.
    async function changeVisibility(value: boolean) {
      setIsPublic(value)
      const failure = await visibilityStatus.run(() => writeTeam({ name: team.name, handle: team.handle, description: team.description, city: team.city, country: team.country, disciplineId: team.disciplineId, contactEmail: team.contactEmail, contactPhone: team.contactPhone, websiteUrl: team.websiteUrl, isPublic: value }))
      if (failure) setIsPublic(!value)
    }
  async function runMemberAction() {
      if (!supabase || !pending) return
      const { kind, member, newRole } = pending
      setMemberBusy(true)
      setMemberError('')
      const { error } = kind === 'role'
        ? await supabase.rpc('update_team_member_role', { p_team_id: team.id, p_user_id: member.userId, p_current_role: member.role, p_new_role: newRole, p_role_label: null })
        : await supabase.rpc('remove_team_member_role', { p_team_id: team.id, p_user_id: member.userId, p_role: member.role })
      setMemberBusy(false)
      if (error) return setMemberError(error.message)
      setPending(null)
      setRoleEdit(null)
      setNotice({ type: 'ok', text: kind === 'role' ? 'Rol actualizado.' : 'Integrante expulsado del equipo.' })
      onSaved()
    }
  async function saveTheme(next: Theme) {
      onTheme(next)
      applyTheme(next === 'claro' ? 'light' : 'dark')
      await preferenceStatus.run(() => savePreferences(next, noticesEnabled))
    }
  async function saveNotices(value: boolean) {
      onNotices(value)
      const failure = await preferenceStatus.run(() => savePreferences(theme, value))
      if (failure) onNotices(!value)
    }

  return {
    startEdit,
    cancelEdit,
    writeTeam,
    saveTeam,
    save,
    changeVisibility,
    runMemberAction,
    saveTheme,
    saveNotices,
  }
}
