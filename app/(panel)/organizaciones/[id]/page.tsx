'use client'

import { Shell } from '../../_components/shell'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'

export default function PublicOrganizationPage() {
  // Primero los hooks y la carga; los valores derivados (createPagePart1) se calculan solo cuando ya llegaron
  // los datos, porque leen campos que al inicio son null (antes la página se caía al abrirla).
  const estado = usePageState()
  usePageSync(estado)
  const { data, loading, error } = estado
  if (loading)
    return (
      <Shell>
        <p className="text-[var(--ax-muted)]">Cargando organización...</p>
      </Shell>
    )
  if (error || !data?.organization)
    return (
      <Shell>
        <div className="rounded-[10px] border border-red-400/30 bg-red-500/10 p-5 text-red-200">{error || 'Esta organización no está disponible.'}</div>
      </Shell>
    )
  const todo = { ...estado, ...createPagePart1({ ...estado }) }
  return <PageBlock1 vm={todo} />
}
