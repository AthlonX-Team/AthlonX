'use client'

import { callPanel } from '../../../../../../Components/admin/admin-shell'
import { canCreateRole, StaffRole } from '../../../../../../lib/admin'
import { supabase } from '../../../../../../lib/supabase'
import { Member } from '../../_components/types'
import type { usePageState } from '../../_hooks/use-page-state'

export function createPagePart1(ctx: ReturnType<typeof usePageState>) {
  const { caller, setMembers, email, setEmail, newRole, setSaving, setTemp, setConfirmId, setConfirmText, setMessage } = ctx

  const creatableRoles = (['administrador', 'colaborador'] as StaffRole[]).filter((role) => canCreateRole(caller, role))
  async function load() {
    setMembers(await callPanel<Member[]>('platform_list_staff'))
  }
  // Quién puede tocar cada cuenta: propietario a administradores y colaboradores; administrador a colaboradores.
  function canManage(target: StaffRole) {
    if (target === 'propietario') return false
    return canCreateRole(caller, target)
  }
  async function run(action: () => Promise<unknown>, success: string) {
    setSaving(true)
    setMessage(null)
    try {
      await action()
      setMessage({ tone: 'success', text: success })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }
  async function addMember() {
    const target = email.trim()
    setSaving(true)
    setMessage(null)
    try {
      // Si el correo no tiene cuenta de AthlonX, el servidor crea una cuenta solo del panel.
      const { data: session } = supabase ? await supabase.auth.getSession() : { data: { session: null } }
      const token = session.session?.access_token
      if (!token) throw new Error('Tu sesión expiró. Inicia sesión nuevamente.')
      const response = await fetch('/api/panel/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: target, role: newRole }),
      })
      const result = (await response.json()) as { userId?: string; error?: string }
      if (!response.ok || !result.userId) throw new Error(result.error || 'No se pudo agregar la cuenta.')
      const userId = result.userId
      const password = await callPanel<string>('platform_reset_staff_password', { p_user: userId })
      setTemp({ email: target, password })
      setEmail('')
      setMessage({ tone: 'success', text: 'Cuenta agregada al panel con contraseña temporal.' })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }
  async function newTemporaryPassword(member: Member) {
    setSaving(true)
    setMessage(null)
    try {
      const password = await callPanel<string>('platform_reset_staff_password', { p_user: member.user_id })
      setTemp({ email: member.email, password })
      setMessage({ tone: 'success', text: 'Se generó una nueva contraseña temporal. Sus sesiones abiertas se cerraron.' })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }
  // Programa la eliminación de la cuenta de AthlonX con el plazo de 15 días del proyecto y la quita del panel.
  async function deleteMember(member: Member) {
    setSaving(true)
    setMessage(null)
    try {
      const date = await callPanel<string>('platform_schedule_staff_account_deletion', { p_user: member.user_id })
      const when = new Date(date).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' })
      setConfirmId(null)
      setConfirmText('')
      setMessage({ tone: 'success', text: `La cuenta de ${member.email} se eliminará el ${when}. Si vuelve a iniciar sesión antes, la recupera.` })
      await load()
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return {
    creatableRoles,
    load,
    canManage,
    run,
    addMember,
    newTemporaryPassword,
    deleteMember,
  }
}
