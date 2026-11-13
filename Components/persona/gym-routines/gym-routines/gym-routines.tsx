'use client'

import { Dumbbell, Info, Plus } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LineaEditable } from '../../gym/linea-editable';
import { RutinaTarjeta } from '../../gym/rutina-tarjeta';
import { supabase } from '../../../../lib/supabase';
import { Ejercicio, Limites, Rutina } from '../../../../lib/exercises';
import { Badge, Button, Card, CardHeader, EmptyState, Notice, FieldLabel, inputClass } from '../../../mi-equipo/ui';
import { SelectorEjercicios } from '../../exercise-picker';
import { Borrador } from '../utils';
import { nuevaLinea } from '../utils';
import { createGymroutinesPart1 } from './gym-routines-modules/actions/part-1';
import { useGymroutinesState } from './gym-routines-modules/hooks/use-gym-routines-state';
import { useGymroutinesSync } from './gym-routines-modules/hooks/use-gym-routines-sync';
import { GymroutinesBlock1 } from './gym-routines-modules/sections/block-1';

export function GymRoutines({ unidadPorDefecto = 'kg' }: { unidadPorDefecto?: 'kg' | 'lb' }) {
  const estado = useGymroutinesState({ unidadPorDefecto })
  const r0 = createGymroutinesPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useGymroutinesSync(todo)
  return (
<div className="grid gap-4">
      <GymroutinesBlock1 vm={todo} />
      </div>
  )
}
