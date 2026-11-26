'use client'

import { FormEvent } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { SearchResult } from '../../../../../Components/busqueda/search-results'
import { Select } from '../../../../../Components/mi-equipo/ui'
import { Filters, Officiality, TypeFilter } from '../../_components/types'
import { PAGE_SIZE, cities, defaultFilters, disciplines, officialityOptions, typeSegments } from '../../_components/utils'
import type { usePageState } from '../../_hooks/use-page-state'

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { inputRef, query, setQuery, searchedQuery, setSearchedQuery, filters, setFilters, typeFilter, results, setResults, visible, setVisible, setLoading, setError } = ctx

  // Se busca siempre en todos los tipos: así el conteo de cada segmento sale de los mismos resultados.
  async function runSearch(term: string, active: Filters) {
    if (!supabase) return setError('Supabase no está configurado.')
    setLoading(true)
    setError('')
    const shared = {
      p_query: term,
      p_officiality: active.officiality,
      p_discipline_code: active.discipline === 'all' ? null : active.discipline,
      p_location: active.location.trim() || null,
      p_limit: 40,
    }
    const [directory, players, divisions] = await Promise.all([
      supabase.rpc('search_directory_filtered', { ...shared, p_result_type: 'todos' }),
      supabase.rpc('search_public_players_filtered', shared),
      supabase.rpc('search_public_team_divisions_filtered', shared),
    ])
    const failure =
      directory.error ||
      (players.error && !players.error.message.includes('search_public_players') ? players.error : null) ||
      (divisions.error && !divisions.error.message.includes('search_public_team_divisions_filtered') ? divisions.error : null)
    if (failure) {
      setLoading(false)
      setResults([])
      setSearchedQuery(term)
      return setError(failure.message)
    }
    const merged = ([...(directory.data ?? []), ...(players.data ?? []), ...(divisions.data ?? [])] as SearchResult[]).sort(
      (left, right) => left.relevance - right.relevance || (left.division_id ? 1 : 0) - (right.division_id ? 1 : 0) || left.display_name.localeCompare(right.display_name)
    )
    const tournamentIds = merged.filter((result) => result.result_type === 'torneo').map((result) => result.entity_id)
    const { data: userData } = await supabase.auth.getUser()
    const { data: ownedTournaments } = tournamentIds.length && userData.user ? await supabase.from('tournaments').select('id, created_by').in('id', tournamentIds) : { data: [] }
    const ownedIds = new Set((ownedTournaments ?? []).filter((tournament) => tournament.created_by === userData.user?.id).map((tournament) => tournament.id))
    // Staff con permiso de árbitro vigente: también ve "Editar" (dirige los partidos del torneo).
    const now = new Date().toISOString()
    const { data: grants } =
      tournamentIds.length && userData.user
        ? await supabase
            .from('tournament_staff_grants')
            .select('tournament_id')
            .in('tournament_id', tournamentIds)
            .eq('staff_user_id', userData.user.id)
            .eq('role', 'arbitro')
            .is('revoked_at', null)
            .lte('starts_at', now)
            .gt('ends_at', now)
        : { data: [] }
    for (const grant of (grants ?? []) as Array<{ tournament_id: string }>) ownedIds.add(grant.tournament_id)
    setResults(merged.map((result) => ({ ...result, can_edit: result.result_type === 'torneo' && ownedIds.has(result.entity_id) })))
    setSearchedQuery(term)
    setVisible(PAGE_SIZE)
    setLoading(false)
  }
  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const term = query.trim()
    if (term.length < 2) return setError('Escribe al menos 2 caracteres o un código AthlonX completo.')
    void runSearch(term, filters)
  }
  // Con una búsqueda hecha, cambiar un filtro vuelve a consultar sin tener que pulsar Buscar.
  function updateFilters(next: Partial<Filters>) {
    const merged = { ...filters, ...next }
    setFilters(merged)
    if (searchedQuery) void runSearch(searchedQuery, merged)
  }
  function clearFilters() {
    updateFilters(defaultFilters)
  }
  function clearQuery() {
    setQuery('')
    setSearchedQuery('')
    setResults([])
    setError('')
    inputRef.current?.focus()
  }
  function applyExample(value: string) {
    setQuery(value)
    inputRef.current?.focus()
  }
  const activeFilterCount = Number(filters.discipline !== 'all') + Number(Boolean(filters.location)) + Number(filters.officiality !== 'todos')
  const counts = Object.fromEntries(typeSegments.map(({ value }) => [value, value === 'todos' ? results.length : results.filter((result) => result.result_type === value).length])) as Record<
    TypeFilter,
    number
  >
  const filtered = typeFilter === 'todos' ? results : results.filter((result) => result.result_type === typeFilter)
  const shown = filtered.slice(0, visible)
  const searched = Boolean(searchedQuery)
  const filterFields = (
    <>
      <Select label="Disciplina" value={filters.discipline} options={disciplines} onChange={(value) => updateFilters({ discipline: value })} />
      <Select label="Ciudad" value={filters.location} options={cities} onChange={(value) => updateFilters({ location: value })} placeholder="Todas las ciudades" />
      <Select label="Registro" value={filters.officiality} options={officialityOptions} onChange={(value) => updateFilters({ officiality: value as Officiality })} />
    </>
  )

  return {
    runSearch,
    submitSearch,
    updateFilters,
    clearFilters,
    clearQuery,
    applyExample,
    activeFilterCount,
    counts,
    filtered,
    shown,
    searched,
    filterFields,
  }
}
