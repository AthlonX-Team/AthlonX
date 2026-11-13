'use client'

import { useCallback, useEffect, useState } from 'react';
import { PersonaProfileView } from '../../../Components/mi-perfil/persona-profile-view/persona-profile-view/persona-profile-view';
import { OrganizationProfileView } from '../../../Components/mi-perfil/organization-profile-view/organization-profile-view/organization-profile-view';
import { TeamProfileView } from '../../../Components/mi-perfil/team-profile-view/team-profile-view/team-profile-view';
import { loadManagedTeams } from '../../../lib/team-access';
import { loadDisciplines, loadOrganizationProfile, loadPreferences } from '../../../lib/mi-perfil/utils-2';
import { loadPersonaProfile, loadTeamProfile } from '../../../lib/mi-perfil/utils/utils';
import type { Discipline, Theme } from '../../../lib/mi-perfil/types';
import { supabase } from '../../../lib/supabase';
import { applyTheme } from '../../../lib/theme';
import { ProfileSkeleton } from './_components/profile-skeleton';
import { Loaded } from './_components/types';
import { initialSection } from './_components/utils';
import { createPagePart1 } from './actions/page/part-1';
import { usePageState } from './_hooks/use-page-state';
import { usePageSync } from './_hooks/use-page-sync';

export default function MiPerfilPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }
  const { loaded, disciplines, theme, setTheme, noticesEnabled, setNoticesEnabled, section, loading, missing, load, changeSection } = todo

  if (loading) return <ProfileSkeleton />
  if (!loaded) {
      return <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
        <div className="mx-auto max-w-[1184px] px-4 pb-16 pt-5 sm:px-8 sm:pt-8 lg:px-10">
          <p className="rounded-[14px] border border-dashed border-[var(--ax-line-strong)] p-6 text-sm text-[var(--ax-muted)]">{missing}</p>
        </div>
      </main>
    }
  if (loaded.kind === 'persona') {
      return (
        <PersonaProfileView
          profile={loaded.profile}
          theme={theme}
          onTheme={setTheme}
          section={section}
          onSection={changeSection}
          noticesEnabled={noticesEnabled}
          onNotices={setNoticesEnabled}
          onProfileSaved={() => void load()}
        />
      )
    }
  if (loaded.kind === 'equipo') {
      return (
        <TeamProfileView
          team={loaded.team}
          disciplines={disciplines}
          theme={theme}
          onTheme={setTheme}
          section={section}
          onSection={changeSection}
          noticesEnabled={noticesEnabled}
          onNotices={setNoticesEnabled}
          onSaved={() => void load()}
        />
      )
    }
  usePageSync(todo)
  return (
<OrganizationProfileView
      organization={loaded.organization}
      disciplines={disciplines}
      theme={theme}
      onTheme={setTheme}
      section={section}
      onSection={changeSection}
      noticesEnabled={noticesEnabled}
      onNotices={setNoticesEnabled}
      onSaved={() => void load()}
    />

      
  )
}
