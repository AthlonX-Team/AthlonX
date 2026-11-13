'use client'

import { useState } from 'react'
import { Ejercicio, Limites, Rutina } from '../../../../../../lib/exercises'
import { Borrador } from '../../../utils'
import type { createGymroutinesPart1 } from '../actions/part-1'

// Estado y valores derivados de gym-routines.
export function useGymroutinesState({ unidadPorDefecto = 'kg' }: { unidadPorDefecto?: 'kg' | 'lb' }) {
  const [rutinas, setRutinas] = useState<Rutina[]>([])
  const [limites, setLimites] = useState<Limites | null>(null)
  const [catalogo, setCatalogo] = useState<Ejercicio[]>([])
  const [propios, setPropios] = useState<Ejercicio[]>([])
  const [usados, setUsados] = useState(0)
  const [armando, setArmando] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const [nombre, setNombre] = useState('')
  const [lineas, setLineas] = useState<Borrador[]>([])
  const [eligiendo, setEligiendo] = useState(false)
  const [confirmar, setConfirmar] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [guardando, setGuardando] = useState(false)
  return {
    unidadPorDefecto,
    rutinas,
    setRutinas,
    limites,
    setLimites,
    catalogo,
    setCatalogo,
    propios,
    setPropios,
    usados,
    setUsados,
    armando,
    setArmando,
    editando,
    setEditando,
    nombre,
    setNombre,
    lineas,
    setLineas,
    eligiendo,
    setEligiendo,
    confirmar,
    setConfirmar,
    error,
    setError,
    mensaje,
    setMensaje,
    guardando,
    setGuardando,
  }
}

export type GymroutinesVm = ReturnType<typeof useGymroutinesState> & ReturnType<typeof createGymroutinesPart1>
