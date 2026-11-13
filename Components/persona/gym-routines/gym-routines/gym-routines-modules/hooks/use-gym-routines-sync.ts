import { useEffect } from 'react';
import type { GymroutinesVm } from './gym-routines-vm';

// Efectos de gym-routines: sincronizan con el estado y con los datos.
export function useGymroutinesSync(vm: GymroutinesVm) {
  const { cargar } = vm
  useEffect(() => { void cargar() }, [])
}
