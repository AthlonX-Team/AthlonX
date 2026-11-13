import type { AccountType, AuthView } from './types'

// Título y descripción de la cabecera según la vista y el tipo de cuenta.
export function authCopy({ view, showTypeStep, isRegister, accountType }: { view: AuthView; showTypeStep: boolean; isRegister: boolean; accountType: AccountType }) {
  const headline = view === 'forgot' ? 'Recupera tu acceso' : view === 'reset' ? 'Crea una nueva contraseña' : showTypeStep ? 'Elige tu cuenta' : 'Crea tu cuenta'

  const description =
    view === 'forgot'
      ? 'Te enviaremos un enlace a tu correo para crear una nueva contraseña.'
      : view === 'reset'
        ? 'Escribe tu nueva contraseña para volver a entrar a AthlonX.'
        : showTypeStep
          ? 'Selecciona el tipo de cuenta que necesitas. Después completas solo los datos que corresponden.'
          : isRegister && accountType === 'equipo'
            ? 'Crea el perfil de tu equipo para organizar su actividad deportiva.'
            : isRegister && accountType === 'organizacion'
              ? 'Registra tu organización para gestionar torneos y demás actividades.'
              : 'Crea tu cuenta para participar, seguir torneos y conectarte con equipos y organizaciones.'

  return { headline, description }
}
