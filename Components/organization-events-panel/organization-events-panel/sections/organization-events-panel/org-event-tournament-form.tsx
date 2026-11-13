import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Button, Notice, Select, inputClass } from '../../../../mi-equipo/ui'
import { DateField } from '../../../../mi-perfil/ui'
import { PANAMA_CITIES } from '../../../../../lib/location-options'
import type { OrganizationeventspanelVm } from '../../_hooks/organization-events-panel-vm'
import { OrgEventFormatOptions } from './org-event-format-options'

// Formulario de torneo del panel de eventos: datos, reglas de la disciplina y fecha. Se guarda como borrador.
export function OrgEventTournamentForm({ vm }: { vm: OrganizationeventspanelVm }) {
  const {
    disciplines,
    onClose,
    name,
    setName,
    disciplineId,
    setDisciplineId,
    modalityError,
    rulesError,
    modalityId,
    setModalityId,
    location,
    setLocation,
    startDate,
    setStartDate,
    message,
    createdTournament,
    loading,
    selectableModalities,
    isFootball,
    createTournament,
    isQuickEvent,
    dateLimits,
    field,
    isBasketball3,
  } = vm
  return (
    <form onSubmit={createTournament} className="space-y-4 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4 sm:p-5">
      <p className="text-[13px] text-[var(--ax-text-secondary)]">
        {isQuickEvent ? 'Torneo no oficial: podrás agregar equipos registrados y equipos temporales.' : 'Nuevo torneo: solo podrás agregar equipos registrados en AthlonX.'}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        {field(
          'Nombre del torneo',
          <input required value={name} onChange={(event) => setName(event.target.value)} className={inputClass} placeholder="Copa AthlonX" />,
          'sm:col-span-2 lg:col-span-1'
        )}
        <Select
          label="Disciplina"
          value={disciplineId}
          onChange={setDisciplineId}
          options={disciplines.map((discipline) => ({ value: discipline.id, label: discipline.name }))}
          placeholder="Seleccionar disciplina"
        />
        <Select
          label="Modalidad"
          value={modalityId}
          onChange={setModalityId}
          options={selectableModalities.map((modality) => ({ value: modality.id, label: modality.name }))}
          placeholder={disciplineId ? 'Seleccionar modalidad' : 'Selecciona una disciplina'}
          disabled={!disciplineId || !selectableModalities.length}
        />
      </div>
      {disciplineId && !selectableModalities.length && <Notice tone="warning" icon={AlertTriangle}>{modalityError || 'Cargando modalidades…'}</Notice>}
      {isFootball && rulesError && <Notice tone="warning" icon={AlertTriangle}>{rulesError}</Notice>}

      <OrgEventFormatOptions vm={vm} />

      <div className="grid gap-4 sm:grid-cols-2">
        <DateField
          label="Fecha de inicio"
          value={startDate}
          onChange={setStartDate}
          min={dateLimits.min}
          max={dateLimits.max}
          hint={isBasketball3 ? undefined : 'El torneo pasa a finalizado solo cuando se conoce al campeón.'}
        />
        {isBasketball3 ? (
          field('Sede', <input required value={location} onChange={(event) => setLocation(event.target.value)} className={inputClass} />)
        ) : (
          <Select label="Ciudad" value={location} onChange={setLocation} options={PANAMA_CITIES.map((city) => ({ value: city, label: city }))} placeholder="Seleccionar ciudad" />
        )}
      </div>

      {message && (
        <Notice tone={createdTournament ? 'success' : 'warning'} icon={createdTournament ? CheckCircle2 : AlertTriangle}>
          {message}
        </Notice>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[var(--ax-muted)]">Se guarda como borrador para completar equipos y fixtures.</p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {onClose && (
            <Button variant="ghost" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
          )}
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Guardando…' : 'Guardar borrador y continuar'}
          </Button>
        </div>
      </div>
    </form>
  )
}
