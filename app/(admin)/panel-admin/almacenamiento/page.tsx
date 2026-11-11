'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Kpi, callPanel, useAdminAccess } from '../../../../Components/admin/admin-shell'
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader } from '../../../../Components/mi-equipo/ui'
import { hasPermission } from '../../../../lib/admin'

type Linea = { bucket?: string; equipo?: string; bytes: number; cantidad: number }
type Uso = {
  generado: string
  supabase: {
    base_bytes: number
    base_limite: number
    base_excede: boolean
    archivos_bytes: number
    archivos_limite: number
    archivos_excede: boolean
    archivos_cantidad: number
    por_bucket: Linea[]
  }
  cloudflare: {
    bytes: number
    limite: number
    excede: boolean
    cantidad: number
    por_bucket: Linea[]
    por_equipo: Linea[]
  }
}

function tamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function porcentaje(usado: number, limite: number) {
  if (!limite) return 0
  return Math.min(100, (usado / limite) * 100)
}

// Barra de uso. Pasa a tono de aviso al 80% y a peligro cuando se excede.
function Barra({ usado, limite, excede }: { usado: number; limite: number; excede: boolean }) {
  const pct = porcentaje(usado, limite)
  const tono = excede || pct >= 100 ? 'danger-text' : pct >= 80 ? 'warning-text' : 'accent'
  return (
    <div className="mt-3">
      <div className="h-2.5 overflow-hidden rounded-full bg-[var(--ax-surface-sunken)]">
        <div className="h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${Math.max(pct, 1)}%`, backgroundColor: `var(--ax-${tono})` }} />
      </div>
      <p className="mt-2 text-xs text-[var(--ax-muted)]">
        {tamano(usado)} de {tamano(limite)} · {pct < 0.1 && usado > 0 ? 'menos del 0,1' : pct.toFixed(1)}%
      </p>
    </div>
  )
}

function Reparto({ titulo, lineas, vacio }: { titulo: string; lineas: Linea[]; vacio: string }) {
  if (lineas.length === 0) return <p className="mt-3 text-sm text-[var(--ax-muted)]">{vacio}</p>
  return (
    <div className="mt-4">
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">{titulo}</p>
      <ul className="mt-2 grid gap-2">
        {lineas.map((l, i) => (
          <li key={i} className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-sm text-[var(--ax-text)]">{l.bucket ?? l.equipo}</span>
            <span className="text-xs text-[var(--ax-muted)]">{l.cantidad} archivo{l.cantidad === 1 ? '' : 's'}</span>
            <span className="text-sm font-semibold tabular-nums text-[var(--ax-text)]">{tamano(l.bytes)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// Consumo de almacenamiento: Supabase (base de datos y archivos) y Cloudflare R2.
// El consumo de R2 sale de nuestra propia tabla de subidas: la API de Cloudflare
// no entrega el uso sin un token de facturación.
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
    return () => { activo = false }
  }, [puede])

  if (!puede) {
    return (
      <>
        <PageHeader title="Almacenamiento" />
        <Card><EmptyState icon={Info} title="Sin permiso" description="Necesitas el permiso de estadísticas para ver el consumo." /></Card>
      </>
    )
  }

  const sb = uso?.supabase
  const cf = uso?.cloudflare
  const excedeAlgo = Boolean(sb?.base_excede || sb?.archivos_excede || cf?.excede)

  return (
    <>
      <PageHeader title="Almacenamiento" description="Lo que ocupa AthlonX en Supabase y en Cloudflare R2, y cuánto falta para el límite de cada plan." />
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}
      {excedeAlgo && <Notice tone="danger" icon={Info}>Se superó el límite de al menos un plan. Revisa los bloques marcados abajo.</Notice>}
      {cargando && <Card><p className="text-sm text-[var(--ax-muted)]">Leyendo el consumo…</p></Card>}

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
                El consumo de R2 se calcula con el registro propio de subidas, no con la API de Cloudflare: esa no entrega el uso sin un token de facturación. El tráfico de salida de R2 no tiene costo, así que no se vigila.
              </p>
            </Card>
          </div>

          <p className="text-xs text-[var(--ax-muted)]">
            Medido el {new Date(uso.generado).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}.
          </p>
        </>
      )}
    </>
  )
}
