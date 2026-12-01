import { Chip, Hero, initialsOf } from '../../../../ui'
import { editableSections, typeLabel } from '../../../utils'
import type { useOrganizationprofileviewState } from '../../_hooks/use-organization-profile-view-state'
import type { createOrganizationprofileviewPart1 } from './part-1'

export function createOrganizationprofileviewPart2(ctx: ReturnType<typeof useOrganizationprofileviewState> & ReturnType<typeof createOrganizationprofileviewPart1>) {
  const { organization, section, canEdit, editing, name, type, startEdit } = ctx

  const hero = (
    <Hero
      initials={initialsOf(name) || 'AX'}
      image={organization.logoUrl || null}
      round={false}
      kindLabel="Organización"
      title={name || 'Organización pendiente'}
      code={organization.athlonxCode}
      chips={
        <>
          {type && <Chip tone="lime">{typeLabel(type)}</Chip>}
          {organization.disciplineNames.map((item) => (
            <Chip key={item} tone="lime">
              {item}
            </Chip>
          ))}
        </>
      }
      canEdit={canEdit && editableSections.includes(section)}
      editing={editing && editableSections.includes(section)}
      onEdit={startEdit}
    />
  )

  return {
    hero,
  }
}
