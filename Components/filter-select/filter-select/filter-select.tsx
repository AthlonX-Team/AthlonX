'use client'

import { Check, ChevronDown, Search } from 'lucide-react';
import { createPortal } from 'react-dom';
import { CSSProperties, KeyboardEvent, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FilterSelectProps } from '../types';
import { CLOSE_MS, MAX_LIST_HEIGHT, SEARCH_THRESHOLD, VIEWPORT_MARGIN } from '../utils';
import { createFilterselectPart1 } from './filter-select-modules/actions/part-1';
import { useFilterselectState } from './filter-select-modules/hooks/use-filter-select-state';
import { useFilterselectSync } from './filter-select-modules/hooks/use-filter-select-sync';
import { FilterselectBlock1 } from './filter-select-modules/sections/block-1';

export function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
  const estado = useFilterselectState({ label, value, options, onChange })
  const r0 = createFilterselectPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useFilterselectSync(todo)
  return (
<div className="flex flex-col gap-2">
      <FilterselectBlock1 vm={todo} />
      </div>
  )
}
