'use client'

export type Discipline = { id: string; name: string; code: string }
export type Modality = { id: string; name: string; code: string; discipline_id: string }
export type Tournament = { id: string; name: string; slug: string | null; athlonx_code: string | null; status: string; is_quick: boolean; season: string | null; cover_url: string | null; discipline_id: string | null; modality_id: string | null; created_by: string; country: string | null; location: string | null; start_date: string | null; end_date: string | null; created_at: string; organization_id: string | null; organizer_team_id: string | null; organizationName: string | null; teamName: string | null }
