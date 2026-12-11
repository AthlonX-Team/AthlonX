import { useState } from 'react'
import { imageFolders } from '../../../../../lib/image-upload'
import { ImageUploadField } from '../../../../image-upload-field/image-upload-field/image-upload-field'
import { inputClass } from '../../../../mi-equipo/ui'
import { StyledSelect } from '../../../../styled-select'
import type { QuickPlayerValues, QuickTeamValues } from '../../../types'

const labelClass = 'block space-y-1.5 text-[13px] font-semibold text-[var(--ax-text-secondary)]'

export function QuickTeamFields({ tournamentId, values, onChange, disabled }: {
  tournamentId: string
  values: QuickTeamValues
  onChange: (field: keyof QuickTeamValues, value: string) => void
  disabled?: boolean
}) {
  // Reservar un archivo distinto evita reemplazar la imagen guardada antes de guardar el formulario.
  const [slot] = useState(() => `equipo-${crypto.randomUUID().slice(0, 8)}`)
  return (
    <>
      <label className={labelClass}>
        <span>Nombre del equipo</span>
        <input required value={values.name} onChange={(event) => onChange('name', event.target.value)} className={inputClass} />
      </label>
      <label className={labelClass}>
        <span>Teléfono</span>
        <input type="tel" value={values.phone} onChange={(event) => onChange('phone', event.target.value)} placeholder="Opcional" className={inputClass} />
      </label>
      <ImageUploadField
        label="Imagen del equipo"
        value={values.logoUrl || null}
        kind="avatar"
        folder={imageFolders.torneo(tournamentId)}
        slot={slot}
        hint="Opcional. JPG, PNG o WebP."
        disabled={disabled}
        onChange={(url) => onChange('logoUrl', url ?? '')}
      />
    </>
  )
}

export function QuickPlayerFields({ values, onChange, positionOptions, positionRequired, disabled }: {
  values: QuickPlayerValues
  onChange: (values: QuickPlayerValues) => void
  positionOptions: string[]
  positionRequired?: boolean
  disabled?: boolean
}) {
  const positions = Array.from(new Set([...positionOptions, values.position].filter(Boolean)))
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <label className={`${labelClass} sm:col-span-3`}>
        <span>Nombre completo</span>
        <input required value={values.name} onChange={(event) => onChange({ ...values, name: event.target.value })} className={inputClass} />
      </label>
      <label className={labelClass}>
        <span>Dorsal</span>
        <input type="number" min="0" max="99" value={values.shirtNumber} onChange={(event) => onChange({ ...values, shirtNumber: event.target.value })} className={inputClass} />
      </label>
      <StyledSelect
        label="Posición"
        value={values.position}
        onChange={(position) => onChange({ ...values, position })}
        options={[{ value: '', label: positionRequired ? 'Seleccionar posición' : 'Posición pendiente' }, ...positions.map((position) => ({ value: position, label: position }))]}
        required={positionRequired}
        disabled={disabled}
        variant="panel"
        className="sm:col-span-2"
      />
    </div>
  )
}
