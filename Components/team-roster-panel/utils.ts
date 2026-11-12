'use client'

import { MemberRole, RosterMember, RosterPerson } from './types';

export const roleNames: Record<MemberRole, string> = {
  owner: 'Propietario',
  atleta: 'Atleta',
  entrenador: 'Entrenador',
  staff: 'Staff',
  directivo: 'Directivo',
}
export const editableRoles: MemberRole[] = ['atleta', 'entrenador', 'staff', 'directivo']
export function memberKey(member: Pick<RosterMember, 'user_id' | 'role'>) {
  return `${member.user_id}-${member.role}`
}
export function roleLabel(role: MemberRole, label: string | null) {
  return label || roleNames[role]
}
export function groupRosterByPerson(roster: RosterMember[]) {
  const people = new Map<string, RosterPerson>()

  roster.forEach((member) => {
    const current = people.get(member.user_id)

    if (current) {
      current.roles.push(member)
      return
    }

    people.set(member.user_id, {
      user_id: member.user_id,
      full_name: member.full_name,
      avatar_url: member.avatar_url,
      username: member.username,
      athlonx_code: member.athlonx_code,
      roles: [member],
    })
  })

  return Array.from(people.values())
}
