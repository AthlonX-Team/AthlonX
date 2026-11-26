'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button, Card, CardHeader, Segment, Select } from '../../mi-equipo/ui'
import { MonthField } from '../../mi-perfil/ui'
import { type ReportPeriod } from './resumen-report'
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Usage } from './types'

// Tesoreros (límite de cuenta) y reportes en PDF y CSV por año o por mes, según el plan del equipo.
// Reporte de un año completo o de un mes: ingresos, gastos y neto por categoría.
function ReportPicker({ years, onReport }: { years: number[]; onReport: (pdf: boolean, period: ReportPeriod) => void }) {
  const today = new Date()
  const [kind, setKind] = useState<'anio' | 'mes'>('anio')
  const [year, setYear] = useState(String(today.getFullYear()))
  const [month, setMonth] = useState(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`)
  const period: ReportPeriod = kind === 'anio' ? { kind, year: Number(year) } : { kind, month }
  return (
    <>
      <p className="text-[13px] text-[var(--ax-muted)]">Estado de resultados con el logotipo del equipo: ingresos, gastos y neto por categoría.</p>
      <div className="flex gap-2" role="group" aria-label="Periodo del reporte">
        <Segment active={kind === 'anio'} label="Año" onClick={() => setKind('anio')} />
        <Segment active={kind === 'mes'} label="Mes" onClick={() => setKind('mes')} />
      </div>
      {kind === 'anio' ? (
        <Select label="Año" value={year} onChange={setYear} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
      ) : (
        <MonthField label="Mes" value={month} onChange={setMonth} />
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" onClick={() => onReport(true, period)}>
          Descargar PDF
        </Button>
        <Button variant="secondary" onClick={() => onReport(false, period)}>
          Descargar CSV
        </Button>
      </div>
    </>
  )
}

export function ResumenInfoCards({ usage, reportsOn, onReport, years }: { usage: Usage; reportsOn: boolean; onReport: (pdf: boolean, period: ReportPeriod) => void; years: number[] }) {
  return (
    <>
      <Card className="flex flex-col gap-3">
        <CardHeader id="tesoreros" title="Tesoreros" />
        {usage && <LimitMeter label="Personas con acceso" used={usage.usage?.tesoreros ?? 0} limit={usage.limits?.tesoreros ?? null} />}
        <p className="text-[13px] text-[var(--ax-muted)]">
          Acceden el propietario, los directivos y las personas con permiso de tesorero. Se asignan en{' '}
          <Link className="font-semibold text-[var(--ax-accent-text)]" href="/mi-perfil?seccion=roles">
            Mi perfil › Roles
          </Link>
          .
        </p>
      </Card>
      <Card className="flex flex-col gap-3">
        <CardHeader id="reportes" title="Reportes" />
        {!reportsOn ? (
          <LockedFeature label="Estado de resultados en PDF y CSV" />
        ) : (
          <ReportPicker years={years} onReport={onReport} />
        )}
      </Card>
    </>
  )
}
