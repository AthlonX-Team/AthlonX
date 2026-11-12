'use client'

export type Status = 'activa' | 'en_recuperacion' | 'de_alta'
export type Injury = {
  id: string
  name: string
  description: string
  diagnosis_path: string | null
  recovery: string
  discharge_path: string | null
  status: Status
  created_at: string
}
