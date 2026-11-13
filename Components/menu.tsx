'use client'

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu as MenuIcon, X, ArrowUpRight } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { links } from './menu/utils';
import { createMenuPart1 } from './menu-modules/actions/part-1';
import { useMenuState } from './menu-modules/hooks/use-menu-state';
import { useMenuSync } from './menu-modules/hooks/use-menu-sync';
import { MenuBlock1 } from './menu-modules/sections/block-1';

export default function Menu() {
  const estado = useMenuState()
  const r0 = createMenuPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useMenuSync(todo)
  return (
<>
      <MenuBlock1 vm={todo} />
      </>
  )
}
