import { supabase } from '../../../../../../lib/supabase';
import { applyTheme } from '../../../../../../lib/theme';
import type { Theme } from '../../../../../../lib/mi-perfil/types';
import { savePreferences } from '../../../../persona-profile-view/utils';
import { Chip, Hero } from '../../../../ui'
import { editableSections } from '../../../utils'
import type { useTeamprofileviewState } from '../../_hooks/use-team-profile-view-state'
import type { createTeamprofileviewPart1 } from './part-1'

export function createTeamprofileviewPart2(ctx: ReturnType<typeof useTeamprofileviewState> & ReturnType<typeof createTeamprofileviewPart1>) {
  const {
    team,
    section,
    canEdit,
    editing,
    name,
    city,
    logoUrl,
    initials,
    disciplineName,
    startEdit,
    theme,
    onTheme,
    noticesEnabled,
    onNotices,
    onSaved,
    setNotice,
    preferenceStatus,
    pending,
    setPending,
    setRoleEdit,
    setMemberBusy,
    setMemberError,
  } = ctx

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

  const hero = (
    <Hero
      initials={initials}
      image={logoUrl || null}
      round={false}
      kindLabel="Equipo"
      title={name || 'Equipo pendiente'}
      code={team.athlonxCode}
      chips={
        <>
          <Chip tone="lime">{disciplineName}</Chip>
          {city && <Chip tone="lime">{city}</Chip>}
          {team.organizationName && <Chip>{team.organizationName}</Chip>}
        </>
      }
      canEdit={canEdit && editableSections.includes(section)}
      editing={editing && editableSections.includes(section)}
      onEdit={startEdit}
    />
  )

  return {
    hero,
    runMemberAction,
    saveTheme,
    saveNotices,
  }
}
