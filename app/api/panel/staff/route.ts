import { NextResponse } from 'next/server'
import { canCreateRole, type PlatformAccess, type StaffRole } from '../../../../lib/admin'
import { EMAIL_MAX_LENGTH } from '../../../../lib/email'
import { caller } from '../../../../lib/server/caller'
import { adminClient } from '../../../../lib/server/paguelofacil'
import { invalidBody, readJson, routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Agrega una cuenta al panel administrativo. Si el correo no tiene cuenta de AthlonX, crea una cuenta solo del
// panel: no aparece en la búsqueda y, si intenta entrar a la plataforma, ve que su correo no está registrado.
export async function POST(request: Request) {
  try {
    const identity = await caller(request)
    if (!identity) return NextResponse.json({ error: 'Inicia sesión.' }, { status: 401 })
    const body = await readJson<{ email?: string; role?: StaffRole }>(request)
    if (!body) return invalidBody()
    const email = body.email?.trim().toLowerCase() ?? ''
    const role = body.role
    if (email.length > EMAIL_MAX_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || (role !== 'administrador' && role !== 'colaborador')) {
      return NextResponse.json({ error: 'Escribe un correo válido y elige el rol.' }, { status: 400 })
    }
    const { data: access } = await identity.client.rpc('platform_my_access')
    if (!canCreateRole((access as PlatformAccess)?.role ?? null, role)) {
      return NextResponse.json({ error: `Tu rol no puede crear cuentas con el rol ${role}.` }, { status: 403 })
    }

    const admin = adminClient()
    let createdId: string | null = null
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      password: `${crypto.randomUUID()}Aa1!`,
      user_metadata: { account_type: 'panel' },
      app_metadata: { panel_only: true },
    })
    if (created.data.user) {
      createdId = created.data.user.id
      await admin.from('profiles').update({ is_searchable: false }).eq('id', createdId)
    } else if (created.error && created.error.code !== 'email_exists') {
      return NextResponse.json({ error: created.error.message }, { status: 400 })
    }

    // La base vuelve a validar el rol de quien crea y que la cuenta no esté ya en el panel.
    const { data: userId, error } = await identity.client.rpc('platform_create_staff', { p_email: email, p_role: role })
    if (error) {
      if (createdId) await admin.auth.admin.deleteUser(createdId)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    return NextResponse.json({ userId, created: Boolean(createdId) })
  } catch (error) {
    return routeError('panel/staff', error, 'No se pudo agregar la cuenta.')
  }
}
