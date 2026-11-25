// Correo al jugador cuando Yappy confirma el pago de su cuota.
import { emailLogoHtml } from './email-brand'

const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export function feePaidEmail({ teamName, month, amount, orderId }: { teamName: string; month: string; amount: number; orderId: string }) {
  const [year, monthNumber] = month.split('-').map(Number)
  const period = `${months[monthNumber - 1]} de ${year}`
  const subject = `Pago recibido: cuota de ${period}`
  const lines = [
    `Tu pago de US$ ${amount.toFixed(2)} por la cuota de ${period} de ${teamName} se realizó con Yappy.`,
    'El dinero llegó directo a tu equipo y la cuota ya aparece como pagada en AthlonX.',
    `Referencia: ${orderId}`,
  ]
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#0b0d0a;font-family:Inter,Arial,sans-serif;color:#f2f5ee">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
${emailLogoHtml()}
<div style="background:#15180f;border:1px solid #2a2f22;border-radius:14px;padding:24px">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escapeHtml(subject)}</h1>
${lines.map((line) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.55;color:#d5dbcc">${escapeHtml(line)}</p>`).join('\n')}
</div>
<p style="margin:16px 0 0;font-size:12px;color:#8b9380">AthlonX · athlonx.world</p>
</div></body></html>`
  return { subject, html, text: [subject, ...lines, 'AthlonX · athlonx.world'].join('\n\n') }
}
