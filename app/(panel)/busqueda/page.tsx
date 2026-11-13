'use client'

import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { SearchEmptyState, SearchResult, SearchResultRow, SearchSkeleton, SearchStartState } from '../../../Components/busqueda/search-results';
import { Button, Card, CardHeader, Notice, PageHeader, Segment, Select, cx } from '../../../Components/mi-equipo/ui';
import { Filters, Officiality, TypeFilter } from './_components/types';
import { PAGE_SIZE, cities, defaultFilters, disciplines, officialityOptions, typeSegments } from './_components/utils';
import { createPagePart1 } from './actions/page/part-1';
import { usePageState } from './_hooks/use-page-state';
import { usePageSync } from './_hooks/use-page-sync';
import { PageBlock1 } from './sections/page/block-1';

export default function SearchPage() {
  const estado = usePageState()
  const r0 = createPagePart1({ ...estado })
  const todo = { ...estado, ...r0 }

  usePageSync(todo)
  return (
<main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <PageBlock1 vm={todo} />
      </main>
  )
}
