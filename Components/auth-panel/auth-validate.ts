import type { AccountType } from './types'

// Nombre de usuario: sin @, en minúsculas.
export function normalizeUsername(value: string) {
  return value.trim().replace(/^@/, '').toLowerCase()
}

// Primer error del formulario de registro, o '' si todo está bien. En inicio de sesión no valida nada.
export function validateAuthForm(input: {
  isRegister: boolean
  acceptedTerms: boolean
  password: string
  confirmation: string | undefined
  accountType: AccountType
  firstName: string
  lastName: string
  organizationName: string
  organizationDisciplines: string[]
  teamName: string
  teamDiscipline: string
  teamCity: string
  publicUsername: string
}) {
  const { isRegister, accountType } = input
  if (isRegister && !input.acceptedTerms) return 'Para crear tu cuenta debes aceptar los Términos y condiciones y la Política de privacidad.'
  if (isRegister && input.password !== input.confirmation) return 'Las contraseñas no coinciden.'
  if (isRegister && accountType === 'persona' && (!input.firstName || !input.lastName)) return 'Ingresa tu nombre y tu apellido.'
  if (isRegister && accountType === 'organizacion' && !input.organizationName) return 'Ingresa el nombre de la organización.'
  if (isRegister && accountType === 'organizacion' && input.organizationDisciplines.length === 0) return 'Selecciona al menos una disciplina para la organización.'
  if (isRegister && accountType === 'equipo' && !input.teamName) return 'Ingresa el nombre del equipo.'
  if (isRegister && accountType === 'equipo' && !input.teamDiscipline) return 'Selecciona la disciplina del equipo.'
  if (isRegister && accountType === 'equipo' && !input.teamCity.trim()) return 'Ingresa la ciudad del equipo.'
  if (isRegister && !/^[a-z0-9._]{3,30}$/.test(normalizeUsername(input.publicUsername))) {
    return 'El nombre de usuario debe tener entre 3 y 30 caracteres, solo minúsculas, números, punto o guion bajo.'
  }
  return ''
}
