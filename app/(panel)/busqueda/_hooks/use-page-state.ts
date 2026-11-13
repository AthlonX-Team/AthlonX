'use client'

import { useRef, useState } from 'react'
import { SearchResult } from '../../../../Components/busqueda/search-results'
import { Filters, TypeFilter } from '../_components/types'
import { PAGE_SIZE, defaultFilters } from '../_components/utils'

// Estado y valores derivados de page.
export function usePageState() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [searchedQuery, setSearchedQuery] = useState('')
  const [filters, setFilters] = useState<Filters>(defaultFilters)
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('todos')
  const [results, setResults] = useState<SearchResult[]>([])
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  return {
    inputRef,
    query,
    setQuery,
    searchedQuery,
    setSearchedQuery,
    filters,
    setFilters,
    typeFilter,
    setTypeFilter,
    results,
    setResults,
    visible,
    setVisible,
    filtersOpen,
    setFiltersOpen,
    loading,
    setLoading,
    error,
    setError,
  }
}
