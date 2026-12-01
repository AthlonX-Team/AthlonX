import { supabase } from '../../../../../../lib/supabase'
import { applyTheme } from '../../../../../../lib/theme'
import type { Theme } from '../../../../../../lib/mi-perfil/types'
import { Chip, Hero, initialsOf } from '../../../../ui'
import { editableSections, roleLabels, savePreferences } from '../../../utils'
import type { usePersonaprofileviewState } from '../../_hooks/use-persona-profile-view-state'
import type { createPersonaprofileviewPart1 } from './part-1'

export function createPersonaprofileviewPart2(ctx: ReturnType<typeof usePersonaprofileviewState> & ReturnType<typeof createPersonaprofileviewPart1>) {
  const { profile, theme, onTheme, section, noticesEnabled, onNotices, avatarUrl, editing, preferenceStatus, setAllowInvitations, displayName, startEdit } = ctx

  async function changeInvitations(value: boolean) {
    setAllowInvitations(value)
    const failure = await preferenceStatus.run(async () => {
      if (!supabase) return 'Supabase no está configurado.'
      const { error } = await supabase.from('profiles').update({ allow_athlete_invitations: value }).eq('id', profile.userId)
      return error?.message ?? ''
    })
    if (failure) setAllowInvitations(!value)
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
      initials={initialsOf(displayName)}
      image={avatarUrl}
      kindLabel="Persona"
      title={displayName}
      code={profile.athlonxCode}
      chips={profile.roles.map((role) => (
        <Chip key={role} tone="lime">
          {roleLabels[role] ?? role}
        </Chip>
      ))}
      canEdit={editableSections.includes(section)}
      editing={editing && editableSections.includes(section)}
      onEdit={startEdit}
    />
  )

  return {
    changeInvitations,
    saveTheme,
    saveNotices,
    hero,
  }
}
