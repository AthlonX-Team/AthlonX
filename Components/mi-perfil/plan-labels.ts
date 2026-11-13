import { formatUsd } from '../../lib/admin'

// Etiquetas de precio y límites de los planes, compartidas por la tarjeta y la vista de mejora.
export function priceLabel(plan: { monthly_price: number; price_pending: boolean }) {
  if (plan.price_pending) return 'Precio por definir'
  return plan.monthly_price === 0 ? 'Gratis' : `${formatUsd(plan.monthly_price)} / mes`
}

export function limitLabel(value: number | null | undefined, unit: string) {
  return value === null || value === undefined ? `${unit} sin límite` : `Hasta ${value} ${unit}`
}
