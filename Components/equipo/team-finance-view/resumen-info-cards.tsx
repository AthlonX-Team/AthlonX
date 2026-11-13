'use client'

import Link from 'next/link'
import { Button, Card, CardHeader } from '../../mi-equipo/ui'
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Usage } from './types'

// Tesoreros (límite de cuenta), reportes en PDF y CSV: se descargan según el plan del equipo.
export function ResumenInfoCards({ usage, reportsOn, onReport }: { usage: Usage; reportsOn: boolean; onReport: (pdf: boolean) => void }) {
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
          <>
            <p className="text-[13px] text-[var(--ax-muted)]">Estado de resultados del año, con el logotipo del equipo.</p>
            <div className="flex flex-wrap gap-2.5">
              <Button variant="secondary" onClick={() => onReport(true)}>
                Descargar PDF
              </Button>
              <Button variant="secondary" onClick={() => onReport(false)}>
                Descargar CSV
              </Button>
            </div>
          </>
        )}
      </Card>
    </>
  )
}
