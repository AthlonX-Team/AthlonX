'use client'

import { UserRound } from 'lucide-react'
import { LocationFields } from '../location-fields'
import { StyledSelect } from '../styled-select'
import { DisciplinePicker } from './discipline-picker'
import { FormSection } from './form-section'
import { fieldClass, labelClass } from './auth-panel-fields'
import { AuthIdentityField } from './auth-panel-fields'
import type { AuthVm } from './use-auth-panel'

// Campos de una cuenta de persona: nombre, apellido y nombre de usuario.
export function PersonFields() {
  return (
    <>
      <FormSection>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="relative block">
            <UserRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-accent-text)]" size={17} />
            <input required name="firstName" autoComplete="given-name" className={`${fieldClass} pl-10`} placeholder="Nombre" aria-label="Nombre" />
          </label>
          <input required name="lastName" autoComplete="family-name" className={fieldClass} placeholder="Apellido" aria-label="Apellido" />
        </div>
      </FormSection>
      <FormSection>
        <AuthIdentityField />
      </FormSection>
    </>
  )
}

// Campos de un equipo: nombre, disciplina, ubicación y nombre de usuario.
export function TeamFields({ vm }: { vm: AuthVm }) {
  return (
    <FormSection>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Nombre del equipo
          <input required name="teamName" className={`${fieldClass} mt-1.5 font-normal`} placeholder="Escribe el nombre" />
        </label>
        <StyledSelect
          label="Disciplina"
          name="teamDiscipline"
          value={vm.teamDiscipline}
          onChange={vm.setTeamDiscipline}
          options={vm.disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))}
          placeholder={vm.disciplineError ? 'Disciplinas no disponibles' : 'Seleccionar disciplina'}
          required
          variant="panel"
        />
      </div>
      <LocationFields variant="panel" country={vm.teamCountry} city={vm.teamCity} onCountryChange={vm.setTeamCountry} onCityChange={vm.setTeamCity} />
      <AuthIdentityField />
    </FormSection>
  )
}

// Campos de una organización: nombre, tipo, ubicación, disciplinas y nombre de usuario.
export function OrganizationFields({ vm }: { vm: AuthVm }) {
  return (
    <FormSection>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className={labelClass}>
          Nombre de la organización
          <input required name="organizationName" className={`${fieldClass} mt-1.5 font-normal`} placeholder="Escribe el nombre" />
        </label>
        <StyledSelect
          label="Tipo de organización"
          name="organizationType"
          value={vm.organizationType}
          onChange={vm.setOrganizationType}
          options={[
            { value: 'organizacion_deportiva', label: 'Organización deportiva' },
            { value: 'comite_olimpico', label: 'Comité olímpico' },
            { value: 'institucion_gubernamental', label: 'Institución gubernamental' },
            { value: 'federacion', label: 'Federación' },
            { value: 'union', label: 'Unión' },
            { value: 'liga', label: 'Liga' },
            { value: 'otro', label: 'Otro' },
          ]}
          variant="panel"
        />
      </div>
      <LocationFields variant="panel" country={vm.organizationCountry} city={vm.organizationCity} onCountryChange={vm.setOrganizationCountry} onCityChange={vm.setOrganizationCity} />
      <DisciplinePicker disciplines={vm.disciplines} selected={vm.organizationDisciplines} onChange={vm.setOrganizationDisciplines} emptyMessage={vm.disciplineError || 'Cargando disciplinas...'} />
      <AuthIdentityField />
    </FormSection>
  )
}
