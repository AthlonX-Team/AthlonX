'use client'

import { BellRing, CheckCircle2, Info } from 'lucide-react'
import { FcGoogle } from 'react-icons/fc'
import { PiMicrosoftOutlookLogo } from 'react-icons/pi'
import Link from 'next/link'
import { Badge, Button, Notice } from '../../../../../mi-equipo/ui'
import { Card, Hint, InlineConfirm, RowList, SaveStatus, Segmented, SettingRow } from '../../../../ui'
import { ReminderEditor } from '../../../../../calendario/reminder-editor'
import { reminderEventTypes } from '../../../../../../lib/reminders'
import { Channel } from '../../../utils'
import { channelOptions } from '../../../utils'
import type { ConnectionssectionVm } from '../hooks/use-connections-section-state'

export function ConnectionssectionBlock1({ vm }: { vm: ConnectionssectionVm }) {
  const {
    accountType,
    channel,
    syncAllowed,
    google,
    googleBusy,
    googleNotice,
    confirmDisconnect,
    setConfirmDisconnect,
    status,
    reminderDefaults,
    unlimitedReminders,
    connectGoogle,
    disconnectGoogle,
    saveReminderDefaults,
    changeChannel,
  } = vm
  return (
    <>
      <Card
        title="Calendarios"
        description={
          accountType === 'persona'
            ? 'Conecta tu calendario para ver tus actividades de AthlonX junto a las tuyas.'
            : 'Conecta un calendario para publicar ahí los eventos de esta cuenta.'
        }
      >
        {googleNotice && (
          <div className="mb-3">
            <Notice tone={googleNotice.tone} icon={googleNotice.tone === 'success' ? CheckCircle2 : Info}>
              {googleNotice.text}
            </Notice>
          </div>
        )}
        <RowList>
          <div className="py-3.5">
            <div className="flex flex-wrap items-center gap-3.5">
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[22px]">
                <FcGoogle />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ax-text)]">
                  Google Calendar
                  {google.connected ? (
                    <Badge tone={google.status === 'error' ? 'warning' : 'success'}>{google.status === 'error' ? 'Revisar conexión' : 'Conectado'}</Badge>
                  ) : (
                    <Badge>No conectado</Badge>
                  )}
                </p>
                <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--ax-muted)]">
                  {google.connected
                    ? google.status === 'error'
                      ? (google.last_error ?? 'La conexión con Google tiene un problema.')
                      : `Conectado como ${google.email ?? 'tu cuenta de Google'}. Los cambios se sincronizan en los dos sentidos.`
                    : 'Tus actividades y eventos en un calendario «AthlonX» dentro de tu Google, en los dos sentidos.'}
                </p>
              </div>
              {google.connected ? (
                <div className="flex flex-wrap gap-2">
                  {google.status === 'error' && (
                    <Button variant="primary" disabled={googleBusy} onClick={() => void connectGoogle()}>
                      Volver a conectar
                    </Button>
                  )}
                  <Button variant="secondary" disabled={googleBusy} onClick={() => setConfirmDisconnect(true)}>
                    Desconectar
                  </Button>
                </div>
              ) : syncAllowed === false ? (
                <Link
                  href={accountType === 'persona' ? '/planes#personas' : accountType === 'equipo' ? '/planes#equipos' : '/planes#organizaciones'}
                  className="text-[13px] font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline"
                >
                  Disponible en Pro
                </Link>
              ) : (
                <Button variant="primary" disabled={googleBusy || syncAllowed === null} onClick={() => void connectGoogle()}>
                  {googleBusy ? 'Abriendo Google…' : 'Conectar'}
                </Button>
              )}
            </div>
            {confirmDisconnect && (
              <InlineConfirm
                title="¿Desconectar Google Calendar?"
                description="Se borra el calendario «AthlonX» de tu Google y AthlonX deja de sincronizar. Tus eventos en AthlonX no se tocan."
                confirmLabel="Desconectar"
                danger
                busy={googleBusy}
                onConfirm={() => void disconnectGoogle()}
                onCancel={() => setConfirmDisconnect(false)}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3.5 py-3.5">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[22px] text-[#0a64d8]"
            >
              <PiMicrosoftOutlookLogo />
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--ax-text)]">
                Outlook<Badge>No conectado</Badge>
              </p>
              <p className="mt-0.5 text-[13px] leading-[18px] text-[var(--ax-muted)]">Tus actividades y eventos de equipo en tu calendario de Outlook.</p>
            </div>
            <Button variant="secondary" disabled>
              Próximamente
            </Button>
          </div>
        </RowList>
        <Hint>
          AthlonX solo usa el calendario «AthlonX» que crea en tu Google; tus otros calendarios no se tocan.
           Lo que crees en ese calendario entra a AthlonX como «Otro», dentro del límite de tu plan.
        </Hint>
      </Card>
      <Card title="Avisos" description="Elige por dónde te llegan los avisos de tus calendarios, convocatorias y equipos." action={<SaveStatus state={status.state} />}>
        <RowList>
          <SettingRow
            title="Recibir avisos"
            description={channel === 'app' ? 'Solo dentro de AthlonX (campana de notificaciones).' : 'Dentro de AthlonX y una copia a tu correo.'}
            right={<Segmented<Channel> label="Canal de avisos" options={channelOptions} value={channel} onChange={(value) => void changeChannel(value)} />}
          />
        </RowList>
        <Hint icon={BellRing}>Los avisos dentro de la app siempre están activos. El correo se envía a tu correo de acceso, no depende de conectar Google.</Hint>
      </Card>
      <Card
        title="Recordatorios por defecto"
        description="Así se llenan los recordatorios de tus eventos nuevos. Puedes cambiarlos en cada evento. Cada tipo puede tener el suyo; si no, se usa el general."
        action={<SaveStatus state={status.state} />}
      >
        <div className="space-y-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--ax-text)]">General</p>
            <ReminderEditor
              rules={reminderDefaults.general ?? []}
              onChange={(codes) => void saveReminderDefaults('general', codes)}
              limit={unlimitedReminders ? null : 1}
              limitNote={unlimitedReminders ? undefined : 'Plan Libre: 1 recordatorio por evento.'}
            />
          </div>
          {reminderEventTypes.map((type) => (
            <div key={type.value}>
              <p className="mb-2 text-sm font-semibold text-[var(--ax-text)]">{type.label}</p>
              <ReminderEditor rules={reminderDefaults[type.value] ?? []} onChange={(codes) => void saveReminderDefaults(type.value, codes)} limit={unlimitedReminders ? null : 1} />
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
