import type { PrintDivision, PrintDocument } from '../types';
import { fitText, roundRect } from '../utils-3';
import { signed } from '../utils';
import type { night } from '../utils';

// Pie de la imagen: leyenda de zona de clasificación, nota de ajustes y marca.
export function drawShareFooter(ctx: CanvasRenderingContext2D, doc: PrintDocument, division: PrintDivision, { c, body }: { c: typeof night; body: string }, zone: number) {
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const footY = 1350 - 64 - 12
  let x = 72
  if (zone) {
    ctx.fillStyle = c.accent
    roundRect(ctx, x, footY - 8, 16, 16, 4)
    ctx.fill()
    ctx.fillStyle = c.muted
    ctx.font = `500 20px ${body}`
    ctx.fillText(division.zoneLabel, x + 26, footY)
    x += 26 + ctx.measureText(division.zoneLabel).width + 28
  }
  const adjustment = division.adjustments[0]
  if (adjustment && doc.options.notes) {
    ctx.fillStyle = c.muted
    ctx.font = `500 20px ${body}`
    ctx.fillText(fitText(ctx, `* ${adjustment.team} ${signed(adjustment.amount)}${adjustment.reason ? ` por ${adjustment.reason.toLowerCase()}` : ''}`, 820 - x), x, footY)
  }
  ctx.textAlign = 'right'
  ctx.fillStyle = c.accent
  ctx.font = `700 20px ${body}`
  ctx.fillText('athlonx.world', 1008, footY)
}
