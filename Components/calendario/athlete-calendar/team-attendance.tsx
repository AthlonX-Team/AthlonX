'use client'

import { AttendancePoll, useEncuesta } from '../attendance-poll'
import { FieldLabel } from '../../mi-equipo/ui';

export function TeamAttendance({ eventId, miRespuesta, refresco }: { eventId: string; miRespuesta?: string | null; refresco: number }) {
  const { encuesta, error } = useEncuesta(eventId, refresco)
  return (
    <div className="mt-5">
      <FieldLabel>Respuestas de los jugadores</FieldLabel>
      {error && <p className="text-sm text-[var(--ax-muted)]">{error}</p>}
      {!error && <AttendancePoll encuesta={encuesta} miRespuesta={miRespuesta} />}
    </div>
  )
}
