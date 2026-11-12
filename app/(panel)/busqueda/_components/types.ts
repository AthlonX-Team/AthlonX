'use client'

import { ResultType } from '../../../../Components/busqueda/search-results';

export type TypeFilter = 'todos' | ResultType
export type Officiality = 'todos' | 'oficiales' | 'no_oficiales'
export type Filters = { discipline: string; location: string; officiality: Officiality }
