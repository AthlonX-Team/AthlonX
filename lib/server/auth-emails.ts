// Correos de cuenta de Supabase Auth (registro, recuperación, cambio de correo…) con el diseño de AthlonX.
// Los arma la ruta /api/auth/email-hook, que Supabase llama en vez de enviar sus propios correos.

export type AuthEmailAction = 'signup' | 'recovery' | 'invite' | 'magiclink' | 'email_change' | 'email' | 'reauthentication'

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

type Content = { subject: string; lines: string[]; button: string | null; showCode: boolean }

function content(action: AuthEmailAction, toNewAddress: boolean): Content {
  switch (action) {
    case 'signup':
      return { subject: 'Confirma tu cuenta de AthlonX', lines: ['Gracias por registrarte en AthlonX.', 'Confirma tu correo para activar tu cuenta.'], button: 'Confirmar correo', showCode: false }
    case 'recovery':
      return {
        subject: 'Restablece tu contraseña de AthlonX',
        lines: ['Recibimos una solicitud para restablecer la contraseña de tu cuenta.', 'Si no fuiste tú, ignora este correo: tu contraseña no cambia.'],
        button: 'Crear nueva contraseña',
        showCode: false,
      }
    case 'invite':
      return { subject: 'Te invitaron a AthlonX', lines: ['Te invitaron a unirte a AthlonX.', 'Acepta la invitación para crear tu cuenta.'], button: 'Aceptar invitación', showCode: false }
    case 'magiclink':
      return { subject: 'Tu enlace para entrar a AthlonX', lines: ['Usa este enlace para entrar a tu cuenta. Vence en unos minutos.'], button: 'Entrar a AthlonX', showCode: false }
    case 'email_change':
      return toNewAddress
        ? { subject: 'Confirma tu nuevo correo en AthlonX', lines: ['Pediste usar este correo en tu cuenta de AthlonX.', 'Confírmalo para terminar el cambio.'], button: 'Confirmar nuevo correo', showCode: false }
        : {
            subject: 'Confirma el cambio de correo de AthlonX',
            lines: ['Pediste cambiar el correo de tu cuenta de AthlonX.', 'Si no fuiste tú, ignora este correo y cambia tu contraseña.'],
            button: 'Confirmar cambio',
            showCode: false,
          }
    case 'reauthentication':
      return { subject: 'Tu código de verificación de AthlonX', lines: ['Usa este código para confirmar que eres tú.'], button: null, showCode: true }
    default:
      return { subject: 'Confirma tu correo en AthlonX', lines: ['Confirma tu correo para continuar.'], button: 'Confirmar correo', showCode: false }
  }
}

export function authEmail(action: AuthEmailAction, link: string, code: string, toNewAddress = false) {
  const { subject, lines, button, showCode } = content(action, toNewAddress)
  const footer = 'Si no pediste este correo, puedes ignorarlo.'
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#0b0d0a;font-family:Inter,Arial,sans-serif;color:#f2f5ee">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 24px;font-size:22px;font-weight:700;letter-spacing:.04em">ATHLON<span style="color:#b4ff45">X</span></p>
<div style="background:#15180f;border:1px solid #2a2f22;border-radius:14px;padding:24px">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escapeHtml(subject)}</h1>
${lines.map((line) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.55;color:#d5dbcc">${escapeHtml(line)}</p>`).join('\n')}
${showCode ? `<p style="margin:20px 0 0;font-size:30px;font-weight:700;letter-spacing:.3em;color:#b4ff45">${escapeHtml(code)}</p>` : ''}
${button ? `<p style="margin:20px 0 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#b4ff45;color:#0b0d0a;text-decoration:none;font-weight:700;font-size:15px;padding:12px 20px;border-radius:10px">${button}</a></p>
<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#8b9380">Si el botón no funciona, copia este enlace en tu navegador:<br><span style="word-break:break-all">${escapeHtml(link)}</span></p>` : ''}
</div>
<p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#8b9380">${footer}</p>
<p style="margin:16px 0 0;font-size:12px;color:#8b9380">AthlonX · athlonx.world</p>
</div></body></html>`
  const text = [subject, ...lines, showCode ? `Código: ${code}` : null, button ? `${button}: ${link}` : null, footer, 'AthlonX · athlonx.world'].filter(Boolean).join('\n\n')
  return { subject, html, text }
}
