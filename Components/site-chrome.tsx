'use client'

import { useEffect, useLayoutEffect, useRef, useState, MouseEvent, ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import Menu from './menu';
import SiteBackground from './site-background';
import AuthPanel from './auth-panel';
import { supabase } from '../lib/supabase';
import { AuthMode } from './site-chrome-modules/actions/part-1';
import { ENTER_MS, EXIT_MS, GLASS, PUBLIC_ORDER, basePath, isRecoveryPending, setRecoveryPending, wait } from './site-chrome/utils';
import { createSitechromePart1 } from './site-chrome-modules/actions/part-1';
import { useSitechromeState } from './site-chrome-modules/hooks/use-site-chrome-state';
import { useSitechromeSync } from './site-chrome-modules/hooks/use-site-chrome-sync';
import { SitechromeBlock1 } from './site-chrome-modules/sections/block-1';

export default function SiteChrome({ children }: { children: ReactNode }) {
  const estado = useSitechromeState({ children })
  const r0 = createSitechromePart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useSitechromeSync(todo)
  return (
<>
      <SitechromeBlock1 vm={todo} />
      </>
  )
}
