// Devuelve el nombre visible de cada evento según la disciplina.
export function getEventTypeLabel(eventType: string) {
  const labels: Record<string, string> = {
    try: 'Try',
    conversion: 'Conversión',
    penalty: 'Penal',
    goal: 'Gol',
    penalty_kick: 'Penal',
    basket_inside: 'Dentro del arco',
    basket_outside: 'Fuera del arco',
    basket_free_throw: 'Tiro libre',
    basket_foul: 'Falta',
  }
  return labels[eventType] || eventType
}

