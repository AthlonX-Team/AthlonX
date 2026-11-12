'use client'

import { permissionLabels, Permission } from '../../../../../lib/admin';

export const allPermissions = Object.keys(permissionLabels) as Permission[]

// Contraseña temporal: el campo ya viene lleno y al hacer clic se copia al portapapeles.
