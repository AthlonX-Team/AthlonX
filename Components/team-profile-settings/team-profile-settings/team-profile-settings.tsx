'use client'

import { Save, Settings2 } from 'lucide-react';
import { ImageUploadField } from '../../image-upload-field/image-upload-field/image-upload-field';
import { imageFolders } from '../../../lib/image-upload';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { StyledSelect } from '../../styled-select';
import { Field } from '../field';
import { Discipline, TeamForm } from '../types';
import { emptyForm } from '../utils';
import { createTeamprofilesettingsPart1 } from './team-profile-settings-modules/actions/part-1';
import { useTeamprofilesettingsState } from './team-profile-settings-modules/hooks/use-team-profile-settings-state';
import { useTeamprofilesettingsSync } from './team-profile-settings-modules/hooks/use-team-profile-settings-sync';
import { TeamprofilesettingsBlock1 } from './team-profile-settings-modules/sections/block-1';

export function TeamProfileSettings({ teamId }: { teamId?: string }) {
  const estado = useTeamprofilesettingsState({ teamId })
  const r0 = createTeamprofilesettingsPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useTeamprofilesettingsSync(todo)
  return (
<section className="rounded-3xl border border-[#1f4057] bg-[#0b1d2c] p-6 sm:p-8">
      <TeamprofilesettingsBlock1 vm={todo} />
      </section>
  )
}
