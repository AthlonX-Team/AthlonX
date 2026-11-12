'use client'

import { Permission, StaffRole } from '../../../../../lib/admin';

export type Member = {
  user_id: string
  role: StaffRole
  is_active: boolean
  email: string
  name: string
  created_at: string
  created_by_name: string
  permissions: Permission[]
}
export type TempAccount = { email: string; password: string }
