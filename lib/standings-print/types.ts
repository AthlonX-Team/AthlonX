export type ResultLetter = 'G' | 'E' | 'P'
export type PrintStandingRow = {
  name: string
  logoUrl: string | null
  played: number
  wins: number
  draws: number
  losses: number
  pointsFor: number
  pointsAgainst: number
  points: number
  adjustment: number
  recent: ResultLetter[]
}
export type PrintDivision = {
  name: string
  rows: PrintStandingRow[]
  zone: number
  zoneLabel: string
  cutLabel: string
  progressLabel: string
  started: boolean
  adjustments: { team: string; amount: number; reason: string }[]
  projectionTitle: string
  projection: [string, string][]
  nextDateLabel: string
  nextMatches: { local: string; visitor: string; detail: string }[]
}
export type PrintOptions = { recent: boolean; notes: boolean; zone: boolean; next: boolean }
export type PrintDocument = {
  tournamentName: string
  organizationName: string
  subtitle: string
  crestUrl: string | null
  monogram: string
  isFootball: boolean
  scoring: [string, string][]
  tiebreakLabel: string
  updatedLabel: string
  printedLabel: string
  divisions: PrintDivision[]
  options: PrintOptions
}

// Paleta de los PDF: los valores del tema claro (--ax-*) y la franja en tema oscuro.
