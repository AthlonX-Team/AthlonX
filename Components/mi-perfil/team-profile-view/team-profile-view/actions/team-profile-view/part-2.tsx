import { Chip, Hero } from '../../../../ui';
import { editableSections } from '../../../utils';
import type { useTeamprofileviewState } from '../../_hooks/use-team-profile-view-state';
import type { createTeamprofileviewPart1 } from './part-1';

export function createTeamprofileviewPart2(ctx: ReturnType<typeof useTeamprofileviewState> & ReturnType<typeof createTeamprofileviewPart1>) {
  const { team, section, canEdit, editing, name, city, logoUrl, initials, disciplineName, startEdit } = ctx

  const hero = (
      <Hero
        initials={initials}
        image={logoUrl || null}
        round={false}
        kindLabel="Equipo"
        title={name || 'Equipo pendiente'}
        code={team.athlonxCode}
        chips={<>
          <Chip tone="lime">{disciplineName}</Chip>
          {city && <Chip tone="lime">{city}</Chip>}
          {team.organizationName && <Chip>{team.organizationName}</Chip>}
        </>}
        canEdit={canEdit && editableSections.includes(section)}
        editing={editing}
        onEdit={startEdit}
      />
    )

  return {
    hero,
  }
}
