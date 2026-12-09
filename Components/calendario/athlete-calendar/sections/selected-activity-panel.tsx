import { EventComments } from '../../event-comments'
import { formatDayLabel, formatTime } from '../../../../lib/athlete-calendar'
import { Button, Card, CardHeader, FieldLabel, Segment } from '../../../mi-equipo/ui'
import { AttendanceSheetPanel, MyAttendanceNote } from '../../attendance-sheet'
import { TeamAttendance } from '../team-attendance'
import { audienceLabels, responses, toEditor } from '../utils'
import type { AthleteVm } from '../vm'

export function SelectedActivityPanel({ vm }: { vm: AthleteVm }) {
  const { anchor, isMgmt, openDraft, organization, refrescoEncuesta, removeActivity, respond, selected, setSelected, team } = vm
  return (
    <>
      {selected && (
        <Card>
          <CardHeader
            id="evento-detalle"
            title={selected.title}
            actions={
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Cerrar
              </Button>
            }
          />
          <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--ax-text)]">
            <p>{selected.all_day ? 'Todo el día' : `${formatDayLabel(new Date(selected.starts_at))} · ${formatTime(selected.starts_at)} – ${formatTime(selected.ends_at)}`}</p>
            {selected.location && <p className="text-[var(--ax-muted)]">{selected.location}</p>}
            {selected.description && <p className="whitespace-pre-line text-[var(--ax-muted)]">{selected.description}</p>}
            {selected.source === 'team' && selected.audience && selected.audience !== 'team' && (
              <p className="text-sm text-[var(--ax-text-secondary)]">
                <span className="text-[var(--ax-muted)]">Dirigido a:</span> {selected.audience_label ?? audienceLabels[selected.audience] ?? 'equipo'}
              </p>
            )}
            <p className="text-[var(--ax-muted)]">{selected.source === 'personal' ? (selected.type_label ?? 'Actividad personal') : (selected.owner_name ?? '')}</p>
          </div>
          {!isMgmt && (selected.source === 'team' || selected.source === 'organization') && (
            <div className="mt-5">
              <FieldLabel>Tu asistencia</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {responses.map((r) => (
                  <Segment key={r.id} active={selected.my_response === r.id} label={r.label} onClick={() => void respond(selected, r.id)} />
                ))}
              </div>
              {selected.source === 'team' && <MyAttendanceNote eventId={selected.id} startsAt={selected.starts_at} />}
            </div>
          )}
          {selected.source === 'team' && <TeamAttendance eventId={selected.id} miRespuesta={selected.my_response} refresco={refrescoEncuesta} />}
          {selected.source === 'team' && <AttendanceSheetPanel eventId={selected.id} startsAt={selected.starts_at} />}
          {selected.source === 'team' && <EventComments eventId={selected.id} inicia={selected.starts_at} />}
          {(selected.source === 'personal' || ((selected.source === 'team' || selected.source === 'organization') && selected.can_edit)) && (
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  openDraft(toEditor(selected, anchor))
                  setSelected(null)
                }}
              >
                Editar
              </Button>
              <Button variant="secondary" onClick={() => void removeActivity(selected)}>
                Eliminar
              </Button>
            </div>
          )}
        </Card>
      )}
    </>
  )
}
