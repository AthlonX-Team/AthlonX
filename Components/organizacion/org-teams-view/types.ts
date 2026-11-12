'use client'

export type OrgTeam = { team_id: string; team_name: string; discipline: string | null; athlonx_code: string | null; owner_name: string; team_group: 'propio' | 'afiliado' | 'vinculado'; via_organization: string | null; members: number }
export type Attendance = { team_id: string; team_name: string; confirmed: number; responses: number; percent: number }
