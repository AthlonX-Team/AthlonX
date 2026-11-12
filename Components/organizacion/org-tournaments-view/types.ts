'use client'

export type OrgTournament = { tournament_id: string; tournament_name: string; discipline: string | null; is_quick: boolean; status: string; teams: number; competition_format: string | null }
export type Sponsor = { id: string; name: string; logo_url: string | null; website_url: string | null }
