// Textos de los correos de renovación y de pagos. El correo usa colores fijos porque los clientes
// de correo no leen las variables del sitio.

export type BillingNotice = {
  id: string
  kind: 'vence_pronto' | 'vence_manana' | 'vence_hoy' | 'ultimo_dia' | 'vencido' | 'pendiente' | 'cerrado' | 'pago_aprobado' | 'pago_rechazado'
  account_type: 'persona' | 'equipo' | 'organizacion'
  account_name: string | null
  plan_code: string
  plan_name: string
  due_date: string | null
  is_renewal: boolean
  amount: number | string | null
  reference: string | null
  email: string | null
}

const reminderKinds = new Set(['vence_pronto', 'vence_manana', 'vence_hoy', 'ultimo_dia', 'vencido', 'pendiente'])

function dateLabel(value: string | null) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)))
}

// Día de gracia: el plan sigue activo hasta el final del día siguiente al vencimiento.
function graceLabel(value: string | null) {
  if (!value) return ''
  const [year, month, day] = value.split('-').map(Number)
  const next = new Date(Date.UTC(year, month - 1, day + 1))
  return dateLabel(next.toISOString().slice(0, 10))
}

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function planLabel(notice: BillingNotice) {
  return notice.account_type === 'equipo' && notice.plan_name === 'Pro' ? 'Equipo Pro' : notice.plan_name
}

// La persona entra a su Suscripción; equipo y organización tienen el plan en la sección Cuenta.
function renewUrl(notice: BillingNotice) {
  const base = (process.env.APP_URL || 'https://athlonx.world').replace(/\/$/, '')
  return `${base}/mi-perfil?seccion=${notice.account_type === 'persona' ? 'suscripcion' : 'cuenta'}&mejorar=1`
}

function content(notice: BillingNotice): { subject: string; lines: string[]; button: string | null } {
  const plan = planLabel(notice)
  const due = dateLabel(notice.due_date)
  const grace = graceLabel(notice.due_date)
  const amount = notice.amount !== null ? `US$ ${Number(notice.amount).toFixed(2)}` : ''
  switch (notice.kind) {
    case 'vence_pronto':
      return {
        subject: `Tu plan ${plan} vence el ${due}`,
        lines: [`Tu plan ${plan} vence el ${due}. Renueva antes para no perder sus funciones.`, `Si renuevas ahora, el mes nuevo empieza a contar desde el ${due}.`],
        button: 'Renovar plan',
      }
    case 'vence_manana':
      return {
        subject: `Tu plan ${plan} vence mañana`,
        lines: [`Tu plan ${plan} vence mañana, ${due}. Renueva hoy para no perder sus funciones.`],
        button: 'Renovar plan',
      }
    case 'vence_hoy':
      return {
        subject: `Tu plan ${plan} vence hoy`,
        lines: [`Tu plan ${plan} vence hoy, ${due}. Renueva para mantener sus funciones.`, `Si no renuevas, tienes 1 día más: hasta el final del ${grace}. Después tu cuenta pasará al plan Free.`],
        button: 'Renovar plan',
      }
    case 'ultimo_dia':
      return {
        subject: `Hoy es el último día para renovar ${plan}`,
        lines: [`Tu plan ${plan} venció ayer, ${due}, y sigue activo solo hasta el final del día de hoy.`, 'Si no renuevas hoy, mañana tu cuenta pasará automáticamente al plan Free.'],
        button: 'Renovar plan',
      }
    case 'vencido':
      return {
        subject: `Tu plan ${plan} se desactivó`,
        lines: [`Tu plan ${plan} venció el ${due} y tu cuenta pasó al plan Free. No perdiste tus datos.`, 'Renueva cuando quieras para recuperar las funciones del plan.'],
        button: 'Renovar plan',
      }
    case 'pendiente':
      return {
        subject: `Tu renovación de ${plan} sigue pendiente`,
        lines: [`Tu plan ${plan} venció el ${due} y tu cuenta sigue en el plan Free.`, 'Puedes renovarlo cuando quieras; tus datos siguen guardados.'],
        button: 'Renovar plan',
      }
    case 'cerrado':
      return {
        subject: `Cerramos tu renovación de ${plan}`,
        lines: [`Tu plan ${plan} venció el ${due} y tu cuenta sigue en el plan Free. No te enviaremos más recordatorios.`, 'Puedes volver a comprarlo cuando quieras desde AthlonX. Tus datos siguen guardados.'],
        button: 'Ver planes',
      }
    case 'pago_aprobado':
      return {
        subject: notice.is_renewal ? `Tu renovación de ${plan} se realizó` : `Tu plan ${plan} está activo`,
        lines: [
          `Recibimos tu pago de ${amount}. Tu plan ${plan} vence el ${due}.`,
          'Te avisaremos 3 días y 1 día antes del vencimiento para que renueves.',
          `Referencia: ${notice.reference ?? ''}`,
        ],
        button: null,
      }
    case 'pago_rechazado':
      return {
        subject: `No se completó el pago de ${plan}`,
        lines: [
          `El pago de ${amount} por tu plan ${plan} no se aprobó y no se hizo ningún cobro.`,
          notice.due_date
            ? `Tu plan sigue activo hasta el final del ${grace}. Si no renuevas antes, vencerá automáticamente y tu cuenta pasará al plan Free.`
            : 'Puedes intentarlo de nuevo con la misma tarjeta o con otra.',
          `Referencia: ${notice.reference ?? ''}`,
        ],
        button: 'Intentar de nuevo',
      }
  }
}

export function billingEmail(notice: BillingNotice) {
  const { subject, lines, button } = content(notice)
  const url = renewUrl(notice)
  const account = notice.account_type === 'persona' ? null : `Cuenta: ${notice.account_type === 'equipo' ? 'equipo' : 'organización'} ${notice.account_name ?? ''}`.trim()
  const footer = reminderKinds.has(notice.kind) ? 'Si no quieres renovar, entra a tu plan en AthlonX y pulsa "No renovar". Dejarás de recibir estos avisos.' : null
  const paragraphs = [account, ...lines].filter(Boolean) as string[]

  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#0b0d0a;font-family:Inter,Arial,sans-serif;color:#f2f5ee">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 24px;font-size:22px;font-weight:700;letter-spacing:.04em">ATHLON<span style="color:#b4ff45">X</span></p>
<div style="background:#15180f;border:1px solid #2a2f22;border-radius:14px;padding:24px">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escapeHtml(subject)}</h1>
${paragraphs.map((line) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.55;color:#d5dbcc">${escapeHtml(line)}</p>`).join('\n')}
${button ? `<p style="margin:20px 0 0"><a href="${url}" style="display:inline-block;background:#b4ff45;color:#0b0d0a;text-decoration:none;font-weight:700;font-size:15px;padding:12px 20px;border-radius:10px">${button}</a></p>` : ''}
</div>
${footer ? `<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#8b9380">${escapeHtml(footer)}</p>` : ''}
<p style="margin:16px 0 0;font-size:12px;color:#8b9380">AthlonX · athlonx.world</p>
</div></body></html>`

  const text = [...paragraphs, button ? `${button}: ${url}` : null, footer, 'AthlonX · athlonx.world'].filter(Boolean).join('\n\n')
  return { subject, html, text }
}
