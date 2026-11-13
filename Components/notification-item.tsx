'use client'

import { Check, X } from 'lucide-react'
import Link from 'next/link'
import { destinoAviso } from '../lib/notification-target'
import { Notification, formatRelative, notificationIcon } from './notifications-menu-utils'

// Una notificación del menú: aviso informativo o con botones para aceptar o rechazar.
export function NotificationItem({
  notification,
  index,
  canRespond,
  onRespond,
  onMarkRead,
  onNavigate,
}: {
  notification: Notification
  index: number
  canRespond: boolean
  onRespond: (notification: Notification, decision: 'accepted' | 'rejected') => void
  onMarkRead: (notification: Notification) => void
  onNavigate: (notification: Notification) => void
}) {
  const Icon = notificationIcon(notification)
  // Con destino, toda la fila lleva ahí. Las que se responden no: sus botones van dentro.
  const destino = !canRespond ? destinoAviso(notification) : null
  const contenido = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[var(--ax-text)]">
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {!notification.read_at && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ax-accent)]" />}
          <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ax-text)]">{notification.title}</p>
          <span className="shrink-0 text-[11px] text-[var(--ax-muted)]">{formatRelative(notification.created_at)}</span>
        </div>
        <p className={`mt-1 text-[13px] leading-5 text-[var(--ax-muted)] ${notification.read_at ? '' : 'pr-9'}`}>{notification.body}</p>
        {canRespond && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="rounded-[6px] bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">Pendiente</span>
            <button
              type="button"
              onClick={() => onRespond(notification, 'accepted')}
              className="inline-flex h-8 cursor-pointer items-center rounded-[10px] bg-[var(--ax-accent)] px-3 text-xs font-bold text-[var(--ax-on-accent)] transition hover:opacity-90"
            >
              Aceptar
            </button>
            <button
              type="button"
              onClick={() => onRespond(notification, 'rejected')}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[10px] border border-[var(--ax-danger-line)] px-3 text-xs
                  font-bold text-[var(--ax-danger-text)] transition hover:bg-[var(--ax-danger-text)]/10"
            >
              <X size={13} />
              Rechazar
            </button>
          </div>
        )}
      </div>
      {!notification.read_at && (
        <button
          type="button"
          onClick={() => onMarkRead(notification)}
          aria-label="Marcar como leída"
          title="Marcar como leída"
          className="absolute bottom-3 right-3 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] border
              border-[var(--ax-accent-line)] text-[var(--ax-accent-text)] transition hover:bg-[var(--ax-accent)]/10"
        >
          <Check size={14} />
        </button>
      )}
    </>
  )
  return (
    <article key={notification.id} className={`relative ${index > 0 ? 'border-t border-[var(--ax-line)]' : ''}`}>
      {destino ? (
        <Link href={destino} onClick={() => onNavigate(notification)} className="flex gap-3 px-4 py-3.5 transition hover:bg-[var(--ax-hover)]">
          {contenido}
        </Link>
      ) : (
        <div className="flex gap-3 px-4 py-3.5">{contenido}</div>
      )}
    </article>
  )
}
