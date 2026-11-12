'use client'

export type RequestState = { id: string; status: 'pending' | 'accepted' | 'rejected'; responded_at: string | null }
export type TournamentInvitationState = { id: string; tournament_id: string; status: 'pending' | 'accepted' | 'declined' | 'cancelled'; responded_at: string | null }
export type Filter = 'all' | 'pending' | 'unread'
