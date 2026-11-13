'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Kpi, callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader } from '../../../../Components/mi-equipo/ui'
import { hasPermission } from '../../../../lib/admin'
import { Barra } from './_components/barra'
import { Reparto } from './_components/reparto'
import { Uso } from './_components/types'
import { tamano } from './_components/utils'

export default function AlmacenamientoPage() {
  const access = useAdminAccess()
  const [uso, setUso] = useState<Uso | null>(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  const puede = hasPermission(access, 'estadisticas')

  useEffect(() => {
    let activo = true
    async function cargar() {
      try {
        const data = await callPanel<Uso>('platform_storage_usage')
        if (activo) setUso(data)
      } catch (e) {
        if (activo) setError(e instanceof Error ? e.message : 'No se pudo leer el consumo.')
      } finally {
        if (activo) setCargando(false)
      }
    }
    if (puede) void cargar()
    else setCargando(false)
    return () => {
      activo = false
    }
  }, [puede])

  if (!puede) {
    return (
      <>
        <PageHeader title="Almacenamiento" />
        <Card>
          <EmptyState icon={Info} title="Sin permiso" description="Necesitas el permiso de estadísticas para ver el consumo." />
        </Card>
      </>
    )
  }

  const sb = uso?.supabase
  const cf = uso?.cloudflare
  const excedeAlgo = Boolean(sb?.base_excede || sb?.archivos_excede || cf?.excede)

  return (
    <>
      <PageHeader title="Almacenamiento" description="Lo que ocupa AthlonX en Supabase y en Cloudflare R2, y cuánto falta para el límite de cada plan." />
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      {excedeAlgo && (
        <Notice tone="danger" icon={Info}>
          Se superó el límite de al menos un plan. Revisa los bloques marcados abajo.
        </Notice>
      )}
      {cargando && (
        <Card>
          <p className="text-sm text-[var(--ax-muted)]">Leyendo el consumo…</p>
        </Card>
      )}

      {uso && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Kpi label="Base de datos" value={tamano(sb!.base_bytes)} hint={`de ${tamano(sb!.base_limite)} · Supabase Free`} />
            <Kpi label="Archivos en Supabase" value={tamano(sb!.archivos_bytes)} hint={`${sb!.archivos_cantidad} archivos · de ${tamano(sb!.archivos_limite)}`} />
            <Kpi label="Archivos en Cloudflare" value={tamano(cf!.bytes)} hint={`${cf!.cantidad} archivos · de ${tamano(cf!.limite)}`} />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <CardHeader
                id="supabase"
                title="Supabase"
                subtitle="Plan Free: 500 MB de base de datos y 1 GB de archivos."
                actions={sb!.base_excede || sb!.archivos_excede ? <Badge tone="danger">Excedido</Badge> : <Badge tone="success">Dentro del límite</Badge>}
              />
              <div className="mt-5">
                <p className="text-sm font-semibold text-[var(--ax-text)]">Base de datos</p>
                <Barra usado={sb!.base_bytes} limite={sb!.base_limite} excede={sb!.base_excede} />
              </div>
              <div className="mt-5">
                <p className="text-sm font-semibold text-[var(--ax-text)]">Archivos</p>
                <Barra usado={sb!.archivos_bytes} limite={sb!.archivos_limite} excede={sb!.archivos_excede} />
              </div>
              <Reparto titulo="Por bucket" lineas={sb!.por_bucket} vacio="No hay archivos en Supabase." />
            </Card>

            <Card>
              <CardHeader
                id="cloudflare"
                title="Cloudflare R2"
                subtitle="Capa gratuita: 10 GB y tráfico de salida sin costo."
                actions={cf!.excede ? <Badge tone="danger">Excedido</Badge> : <Badge tone="success">Dentro del límite</Badge>}
              />
              <div className="mt-5">
                <p className="text-sm font-semibold text-[var(--ax-text)]">Archivos</p>
                <Barra usado={cf!.bytes} limite={cf!.limite} excede={cf!.excede} />
              </div>
              <Reparto titulo="Por bucket" lineas={cf!.por_bucket} vacio="Todavía no se ha subido nada a R2." />
              <Reparto titulo="Por equipo (los 15 que más ocupan)" lineas={cf!.por_equipo} vacio="Sin consumo por equipo todavía." />
              <p className="mt-4 text-xs text-[var(--ax-muted)]">
                El consumo de R2 se calcula con el registro propio de subidas, no con la API de Cloudflare: esa no entrega el uso sin un token de facturación. El tráfico de salida de R2 no tiene
                costo, así que no se vigila.
              </p>
            </Card>
          </div>

          <p className="text-xs text-[var(--ax-muted)]">Medido el {new Date(uso.generado).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.</p>
        </>
      )}
    </>
  )
}
