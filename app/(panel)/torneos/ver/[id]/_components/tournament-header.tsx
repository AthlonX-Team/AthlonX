import { ArrowLeft, Check, CircleAlert, Pencil, X } from 'lucide-react'
import { Badge, Button, Notice } from '../../../../../../Components/mi-equipo/ui'
import { StatTile, StatusBadge, TournamentHero, TournamentTabs, defaultMeta } from '../../../../../../Components/torneo/ui'
import { formatDateRange } from '../_lib/tournament-utils'
import { TournamentImagesPanel } from './tournament-images-panel'
import type { TournamentVm } from '../_actions/tournament-vm'

export function TournamentHeader({ vm }: { vm: TournamentVm }) {
  const {
    canManage,
    canRunMatches,
    discardUnsavedChanges,
    editMode,
    error,
    exitEditMode,
    message,
    pendingChanges,
    pendingSection,
    requestSection,
    router,
    saveBeforeNavigate,
    section,
    setEditMode,
    setMessage,
    setPendingSection,
    showOperationSave,
    sport,
    stats,
    tabs,
    tournament,
  } = vm
  return (
    <>
      <div className="ax-v2 space-y-5">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-1 text-sm font-semibold text-[var(--ax-muted)] transition-colors hover:text-[var(--ax-text)]"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          Volver
        </button>
        <TournamentHero
          name={tournament.name}
          sport={sport}
          bannerUrl={tournament.cover_url}
          photoUrl={tournament.logo_url}
          code={tournament.athlonx_code}
          badges={
            <>
              <StatusBadge status={tournament.status} />
              {tournament.modality && (
                <Badge tone="success" dot={false}>
                  {tournament.modality.name}
                </Badge>
              )}
              {tournament.is_quick ? <Badge tone="warning">Torneo rápido</Badge> : <Badge>Oficial</Badge>}
              {tournament.season && <Badge>Temporada {tournament.season}</Badge>}
            </>
          }
          meta={defaultMeta(
            formatDateRange(tournament.start_date, tournament.end_date),
            [tournament.location, tournament.country].filter(Boolean).join(', '),
            tournament.organization?.name || tournament.organizer_team?.name
          )}
          actions={
            canRunMatches &&
            (editMode ? (
              <>
                <Badge tone="warning">Modo edición</Badge>
                <Button variant="ghost" icon={X} onClick={exitEditMode}>
                  Salir de edición
                </Button>
              </>
            ) : (
              <Button
                variant="primary"
                icon={Pencil}
                onClick={() => {
                  setEditMode(true)
                  setMessage('')
                  // El staff solo dirige partidos: se lleva directo a esa sección.
                  if (!canManage) requestSection('partidos')
                }}
              >
                {canManage ? 'Editar torneo' : 'Editar partidos'}
              </Button>
            ))
          }
        />
        {canManage && editMode && <TournamentImagesPanel tournamentId={tournament.id} logoUrl={tournament.logo_url} coverUrl={tournament.cover_url} />}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {stats.map((stat) => (
            <StatTile key={stat.label} {...stat} />
          ))}
        </div>
        <TournamentTabs tabs={tabs} active={section} onChange={(value) => requestSection(value)} />
        {pendingSection && (
          <Notice
            tone="warning"
            icon={CircleAlert}
            action={
              <div className="flex shrink-0 gap-2">
                <Button size="sm" variant="ghost" onClick={() => setPendingSection(null)}>
                  Seguir editando
                </Button>
                <Button size="sm" variant="danger" onClick={discardUnsavedChanges}>
                  Descartar
                </Button>
                <Button size="sm" variant="primary" onClick={saveBeforeNavigate}>
                  Guardar
                </Button>
              </div>
            }
          >
            Tienes cambios sin guardar en esta sección. Guárdalos o descártalos antes de cambiar de pestaña.
          </Notice>
        )}
        {message && !pendingChanges && !showOperationSave && (
          <Notice
            tone={/no se|no es|no puede|no hay|error|debe|necesita|máximo|completa|selecciona|guarda o descarta/i.test(message) ? 'warning' : 'success'}
            icon={/no se|no es|no puede|error/i.test(message) ? CircleAlert : Check}
          >
            {message}
          </Notice>
        )}
      </div>
    </>
  )
}
