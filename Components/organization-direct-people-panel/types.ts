'use client'

export type Profile = {
  id: string
  full_name: string
  username: string | null
  athlonx_code: string | null
  avatar_url: string | null
}
export type DirectPerson = {
  user_id: string
  full_name: string
  avatar_url: string | null
  role_label: string
  status: string
}

// Personas de la organización (diseño de Figma: Org · Organización). Respeta el límite de directivos y staff del plan.
