'use client'

import { Button, Card, CardHeader, FieldLabel, Select, inputClass } from '../../mi-equipo/ui'
import { DateField } from '../../mi-perfil/ui'
import { FilePick } from './file-pick'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Chip } from '../../organizacion/plan-ui/chip'
import { Row } from './row'
import { money, openFile, shortDate } from '../finance-shared'

export type SponsorRow = { id: string; name: string; amount: number; period: string; ends_on: string | null; contract_path: string | null }
export type SponsorForm = { name: string; amount: string; period: string; ends: string; file: File | null }

// Días que faltan para que venza el contrato (null si no tiene fecha de fin).
const daysLeft = (d: string | null) => (d ? Math.ceil((new Date(`${d}T12:00:00`).getTime() - Date.now()) / 86400000) : null)

// Patrocinios: lista con vencimiento y formulario para agregar uno con su contrato.
export function ResumenSponsorsCard({
  sponsorsOn,
  sponsors,
  sponsorForm,
  setSponsorForm,
  saveSponsor,
}: {
  sponsorsOn: boolean
  sponsors: SponsorRow[]
  sponsorForm: SponsorForm | null
  setSponsorForm: (value: SponsorForm | null) => void
  saveSponsor: () => Promise<void>
}) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="patrocinios" title="Patrocinios" />
      {!sponsorsOn ? (
        <LockedFeature label="Patrocinios como ingresos" />
      ) : (
        <>
          {sponsors.map((s) => {
            const left = daysLeft(s.ends_on)
            return (
              <Row
                key={s.id}
                title={s.name}
                sub={`${money(s.amount)} ${s.period === 'mensual' ? 'al mes' : s.period === 'anual' ? 'al año' : 'único'}${s.ends_on ? ` · vence el ${shortDate(s.ends_on)}` : ''}`}
                chip={
                  left !== null && left <= 30 ? (
                    <Chip tone="orange">{left < 0 ? 'Vencido' : `Vence en ${left} días`}</Chip>
                  ) : (
                    <Chip tone="accent">Vigente</Chip>
                  )
                }
                right={
                  s.contract_path && (
                    <Button size="sm" variant="secondary" onClick={() => void openFile(s.contract_path!)}>
                      Contrato
                    </Button>
                  )
                }
              />
            )
          })}
          {sponsorForm ? (
            <div className="flex flex-col gap-2.5 rounded-[14px] border border-[var(--ax-line)] p-3">
              <input className={inputClass} placeholder="Nombre" value={sponsorForm.name} onChange={(e) => setSponsorForm({ ...sponsorForm, name: e.target.value })} />
              <input
                className={inputClass}
                placeholder="Monto"
                inputMode="decimal"
                value={sponsorForm.amount}
                onChange={(e) => setSponsorForm({ ...sponsorForm, amount: e.target.value })}
              />
              <Select
                label="Periodo"
                hideLabel
                value={sponsorForm.period}
                onChange={(period) => setSponsorForm({ ...sponsorForm, period })}
                options={[
                  { value: 'mensual', label: 'Mensual' },
                  { value: 'anual', label: 'Anual' },
                  { value: 'unico', label: 'Pago único' },
                ]}
              />
              <DateField label="Vence" value={sponsorForm.ends} onChange={(ends) => setSponsorForm({ ...sponsorForm, ends })} min={new Date().toISOString().slice(0, 10)} max={`${new Date().getFullYear() + 10}-12-31`} placeholder="Sin fecha de fin" />
              <div>
                <FieldLabel>Contrato (opcional)</FieldLabel>
                <FilePick file={sponsorForm.file} onChange={(file) => setSponsorForm({ ...sponsorForm, file })} accept="application/pdf,image/*" label="Adjuntar contrato" />
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setSponsorForm(null)}>
                  Cancelar
                </Button>
                <Button variant="primary" disabled={!sponsorForm.name.trim()} onClick={() => void saveSponsor()}>
                  Guardar
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <Button variant="secondary" onClick={() => setSponsorForm({ name: '', amount: '', period: 'mensual', ends: '', file: null })}>
                Agregar patrocinador
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  )
}
