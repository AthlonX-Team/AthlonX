'use client'

import { Bell, Check, Hash, Trophy, UserPlus, X } from 'lucide-react'
import Link from 'next/link'
import { NotificationItem } from './notification-item'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { announceHeaderMenu, useDismissableMenu } from './header-menu-dismiss'
import { Notification, notificationIcon, formatRelative } from './notifications-menu-utils'

export function NotificationsMenu() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [message, setMessage] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  useDismissableMenu(containerRef, 'notifications', open, () => setOpen(false))

  async function loadNotifications() {
    if (!supabase) return
    const { data } = await supabase
      .from('user_notifications')
      .select('id, title, body, link, affiliation_request_id, player_number_change_request_id, tournament_team_invitation_id, read_at, created_at')
      .order('created_at', { ascending: false })
      .limit(8)
    setNotifications(data ?? [])
  }

  useEffect(() => {
    void loadNotifications()
  }, [])

  // Marca una notificación como leída: el ganchito desaparece y el contador de la campana baja.
  async function markRead(notification: Notification) {
    if (!supabase || notification.read_at) return
    const readAt = new Date().toISOString()
    const { error } = await supabase.from('user_notifications').update({ read_at: readAt }).eq('id', notification.id)
    if (error) return setMessage(error.message)
    setNotifications((current) => current.map((item) => (item.id === notification.id ? { ...item, read_at: readAt } : item)))
  }

  async function respond(notification: Notification, decision: 'accepted' | 'rejected') {
    if (!supabase) return
    if (notification.tournament_team_invitation_id) {
      const { error } = await supabase.rpc('respond_tournament_team_invitation', {
        p_invitation_id: notification.tournament_team_invitation_id,
        p_decision: decision === 'rejected' ? 'declined' : decision,
      })
      if (error) return setMessage(error.message)
      setNotifications((current) => current.filter((item) => item.id !== notification.id))
      window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
      setMessage(decision === 'accepted' ? 'Invitacion al torneo aceptada.' : 'Invitacion al torneo rechazada.')
      return
    }
    const rpcName = notification.player_number_change_request_id ? 'respond_player_number_change_request' : 'respond_affiliation_request'
    const requestId = notification.player_number_change_request_id || notification.affiliation_request_id
    if (!requestId) return
    const { error } = await supabase.rpc(rpcName, { p_request_id: requestId, p_decision: decision })
    if (error) return setMessage(error.message)
    setNotifications((current) => current.filter((item) => item.id !== notification.id))
    window.dispatchEvent(new CustomEvent(notification.player_number_change_request_id ? 'athlonx-roster-updated' : 'athlonx-affiliation-updated'))
    if (decision === 'accepted') window.setTimeout(() => window.location.reload(), 250)
    setMessage(decision === 'accepted' ? 'Vinculación aceptada.' : 'Solicitud rechazada.')
  }

  const unread = notifications.filter((notification) => !notification.read_at).length
  const canRespond = (notification: Notification) =>
    Boolean(
      !notification.read_at &&
        (notification.affiliation_request_id || notification.tournament_team_invitation_id || (notification.player_number_change_request_id && notification.title === 'Solicitud de cambio de numero'))
    )

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const nextOpen = !open
          setOpen(nextOpen)
          setMessage('')
          if (nextOpen) {
            announceHeaderMenu('notifications')
            void loadNotifications()
          }
        }}
        aria-label="Ver notificaciones"
        className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-[14px] border border-[#29485d] text-[#b4ff45]
            transition-all duration-300 hover:border-[#b4ff45] hover:bg-[#b4ff45]/10"
      >
        <Bell size={19} />
        {unread > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-[#ff7d88] px-1 text-[10px] font-bold text-[#07131e]">{unread}</span>}
      </button>
      {open && (
        <div className="ax-v2 fixed left-[max(1rem,env(safe-area-inset-left))] right-[max(1rem,env(safe-area-inset-right))] top-[4.75rem] z-50
            flex max-h-[calc(100dvh-6rem)] w-auto flex-col overflow-hidden rounded-[14px] border border-[var(--ax-line)]
            bg-[var(--ax-surface)] text-[var(--ax-text)] shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-14 sm:max-h-none
            sm:w-[min(400px,calc(100vw-2rem))]">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--ax-line)] px-4 py-3.5">
            <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Notificaciones</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar notificaciones"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--ax-line)] text-[var(--ax-muted)] transition hover:bg-[var(--ax-hover)]"
            >
              <X size={15} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto sm:max-h-80 sm:flex-none">
            {notifications.map((notification, index) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                index={index}
                canRespond={canRespond(notification)}
                onRespond={respond}
                onMarkRead={markRead}
                onNavigate={(target) => {
                  setOpen(false)
                  void markRead(target)
                }}
              />
            ))}
            {!notifications.length && <p className="px-4 py-8 text-center text-sm text-[var(--ax-muted)]">No tienes notificaciones nuevas.</p>}
          </div>
          {message && (
            <p role="status" className="border-t border-[var(--ax-line)] px-4 py-3 text-xs text-[var(--ax-text-secondary)]">
              {message}
            </p>
          )}
          <div className="shrink-0 border-t border-[var(--ax-line)] p-3">
            <Link
              href="/notificaciones"
              onClick={() => setOpen(false)}
              className="flex h-10 items-center justify-center rounded-[10px] border border-[var(--ax-accent-line)] text-[13px] font-bold
                  text-[var(--ax-accent-text)] transition hover:bg-[var(--ax-accent)]/10"
            >
              Ver historial completo
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
