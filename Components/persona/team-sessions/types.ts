'use client'

export type Comentario = {
  id: string
  cuerpo: string
  creado: string
  para_mi: boolean
  para_equipo: boolean
  destinatario: string
  autor: string
}
export type Sesion = {
  id: string
  team_id: string
  equipo: string
  title: string
  location: string | null
  inicia: string
  termina: string
  fecha: string
  mi_respuesta: string | null
  puedo_comentar: boolean
  comentarios?: Comentario[]
}
export type Datos = { proximo: Sesion | null; ultimo: (Sesion & { comentarios: Comentario[] }) | null }
export type Companero = { user_id: string; nombre: string }

// Los mismos valores que acepta calendar_attendance: 'yes' y 'no' no existen ahí.
