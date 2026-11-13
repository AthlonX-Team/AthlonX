import { useLayoutEffect } from 'react';
import { PersonalType } from '../../types';
import type { PersonaltypessheetVm } from './personal-types-sheet-vm';

// Efectos de personal-types-sheet: sincronizan con el estado y con los datos.
export function usePersonaltypessheetSync(vm: PersonaltypessheetVm) {
  const { types, localOrder, liftedRef, rowRefs, previousTops } = vm
  useLayoutEffect(() => {
      const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      for (const type of types.length ? (localOrder ? localOrder.map((id) => types.find((item) => item.id === id)).filter((item): item is PersonalType => Boolean(item)) : types) : []) {
        const el = rowRefs.current[type.id]
        if (!el) continue
        const top = el.getBoundingClientRect().top
        const before = previousTops.current[type.id]
        if (!reduce && before !== undefined && liftedRef.current !== type.id) {
          const delta = before - top
          if (Math.abs(delta) > 0.5) el.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.22,.61,.36,1)' })
        }
        previousTops.current[type.id] = top
      }
    })
}
