'use client'

export type Question = { id: string; position: number; type: string; label: string; options: string[]; min: number | null; max: number | null }
export type Occurrence = { id: string; period_key: string; opens_at: string; closes_at: string; responded: number }
export type SurveyResponse = { id: string; occurrence_id: string; submitted_at: string; athlete_id: string | null; name: string | null; answers: Record<string, unknown> }
export type Results = {
  survey: { id: string; title: string; kind: 'fija' | 'no_fija'; frequency: string | null; anonymous: boolean }
  questions: Question[]
  occurrences: Occurrence[]
  athletes: number
  responses: SurveyResponse[]
}
