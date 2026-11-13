'use client'

import type { usePageState } from '../../_hooks/use-page-state';

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { setSection } = ctx

  function changeSection(next: string) {
      setSection(next)
      const url = new URL(window.location.href)
      url.searchParams.set('seccion', next)
      window.history.replaceState(null, '', url.toString())
    }

  return {
    changeSection,
  }
}
