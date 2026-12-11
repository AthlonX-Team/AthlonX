'use client'

import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { SearchEmptyState, SearchResultRow, SearchSkeleton, SearchStartState } from '../../../../../Components/busqueda/search-results'
import { Button, Card, CardHeader, Notice, PageHeader, Segment, cx } from '../../../../../Components/mi-equipo/ui'
import { PAGE_SIZE, typeSegments } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock1({ vm }: { vm: PageVm }) {
  const {
    inputRef,
    query,
    setQuery,
    searchedQuery,
    filters,
    typeFilter,
    setTypeFilter,
    results,
    setVisible,
    filtersOpen,
    setFiltersOpen,
    loading,
    error,
    setError,
    submitSearch,
    clearFilters,
    clearQuery,
    applyExample,
    activeFilterCount,
    counts,
    filtered,
    shown,
    searched,
    filterFields,
  } = vm
  return (
    <>
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader title="Explorar" description="Encuentra personas, equipos, organizaciones y torneos por nombre, @usuario o código AthlonX." />

        <form onSubmit={submitSearch} className="flex gap-2.5 sm:gap-3" role="search">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Buscar en AthlonX</span>
            <Search size={18} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setError('')
              }}
              placeholder="Nombre, @usuario o código"
              className={[
                'h-[52px] w-full rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface)] pl-11 pr-11 text-base text-[var(--ax-text)]',
                'transition-[border-color,box-shadow] duration-150 placeholder:text-[var(--ax-muted)]',
                'hover:border-[var(--ax-muted)] focus:border-[var(--ax-accent-text)] focus:shadow-[0_0_0_3px_var(--ax-accent-soft)] focus:outline-none [&::-webkit-search-cancel-button]:hidden',
              ].join(' ')}
            />
            {query && (
              <button
                type="button"
                onClick={clearQuery}
                aria-label="Borrar búsqueda"
                className={[
                  'absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg',
                  'text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]',
                ].join(' ')}
              >
                <X size={16} />
              </button>
            )}
          </label>
          <Button type="submit" variant="primary" disabled={loading} className="!h-[52px] px-5">
            {loading ? 'Buscando…' : 'Buscar'}
          </Button>
        </form>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Tipo de resultado">
          {typeSegments.map(({ value, label }) => (
            <Segment key={value} active={typeFilter === value} label={label} count={searched ? counts[value] : undefined} onClick={() => setTypeFilter(value)} />
          ))}
        </div>

        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <Button icon={SlidersHorizontal} variant={filtersOpen || activeFilterCount ? 'accent' : 'secondary'} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((current) => !current)}>
              Filtros{activeFilterCount ? ` · ${activeFilterCount}` : ''}
              <ChevronDown size={15} aria-hidden="true" className={cx('transition-transform duration-150', filtersOpen && 'rotate-180')} />
            </Button>
            {activeFilterCount ? (
              <button type="button" onClick={clearFilters} className="cursor-pointer text-[13px] font-semibold text-[var(--ax-accent-text)]">
                Limpiar
              </button>
            ) : (
              <span className="text-[13px] text-[var(--ax-muted)]">Sin filtros aplicados</span>
            )}
          </div>
          {filtersOpen && <div className="ax-drop-in mt-3 space-y-4 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4">{filterFields}</div>}
        </div>

        <div className="hidden gap-3 sm:grid sm:grid-cols-3 xl:hidden">{filterFields}</div>

        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)] xl:items-start">
          <Card className="hidden space-y-4 xl:block" labelledBy="search-filters">
            <CardHeader
              id="search-filters"
              title="Filtros"
              actions={
                <button
                  type="button"
                  onClick={clearFilters}
                  disabled={!activeFilterCount}
                  className="cursor-pointer text-[13px] font-semibold text-[var(--ax-accent-text)] disabled:cursor-default disabled:text-[var(--ax-muted)]"
                >
                  Limpiar
                </button>
              }
            />
            {filterFields}
          </Card>

          <Card labelledBy="search-results" className="space-y-3">
            <CardHeader
              id="search-results"
              title="Resultados"
              subtitle={searched && !loading ? `${filtered.length} ${filtered.length === 1 ? 'resultado' : 'resultados'} para “${searchedQuery}”` : undefined}
            />
            {error && <Notice tone="danger" icon={X}>{error}</Notice>}
            {loading ? (
              <SearchSkeleton />
            ) : !searched ? (
              <SearchStartState onExample={applyExample} />
            ) : !filtered.length ? (
              !error && (
                <SearchEmptyState
                  query={searchedQuery}
                  filtersActive={activeFilterCount > 0 || typeFilter !== 'todos'}
                  onClearFilters={() => {
                    setTypeFilter('todos')
                    clearFilters()
                  }}
                />
              )
            ) : (
              <>
                <ul className="-mx-1 sm:mx-0">
                  {shown.map((result) => (
                    <SearchResultRow key={`${result.result_type}-${result.entity_id}-${result.division_id || 'general'}`} result={result} />
                  ))}
                </ul>
                <div className="flex items-center justify-between gap-3 border-t border-[var(--ax-line)] pt-4 text-[13px]">
                  <span className="text-[var(--ax-muted)]">
                    Mostrando {shown.length} de {filtered.length}
                  </span>
                  {shown.length < filtered.length && (
                    <button
                      type="button"
                      onClick={() => setVisible((current) => current + PAGE_SIZE)}
                      className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--ax-accent-text)]"
                    >
                      Cargar más
                      <ChevronDown size={15} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
