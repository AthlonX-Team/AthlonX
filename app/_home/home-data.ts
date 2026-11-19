import { BarChart3, CalendarCheck, ClipboardList, Trophy, UserRound, Users, Wallet } from 'lucide-react'
import { BasketballIcon, RugbyBallIcon, SoccerBallIcon } from '../../Components/sport-icons'

// Precio del plan Pro, en dólares al mes. Cambiarlo aquí actualiza la portada.
export const PRO_PRICE = '4.99'

export const pillars = [
  { title: 'Organiza', text: 'Plantilla, convocatorias por fecha y cuotas, siempre al día.' },
  { title: 'Responde', text: 'Cada jugador contesta desde el calendario de todos sus equipos.' },
  { title: 'Mide', text: 'Tests por atributo, estadísticas de partidos y evolución individual.' },
]

export const actions = [
  { icon: ClipboardList, title: 'Arma tu plantilla', text: 'Convocatorias por fecha, con cada jugador a la vista.' },
  { icon: CalendarCheck, title: 'Confirma la asistencia', text: 'Voy, Tal vez o No voy, desde el calendario de todos tus equipos.' },
  { icon: BarChart3, title: 'Mide tu rendimiento', text: 'Tests por atributo y su evolución en el tiempo.' },
  { icon: Trophy, title: 'Sigue la tabla de posiciones', text: 'Partidos, resultados y clasificación en un solo panel.' },
  { icon: Wallet, title: 'Controla las cuotas', text: 'Quién pagó y quién debe, sin hojas de cálculo.' },
]

export const audiences = [
  { icon: Users, title: 'Equipos', text: 'Crea tu equipo, añade a tu plantilla y deja que tu directiva lleve cuotas y finanzas.', step: 'Crea tu equipo en pocos minutos' },
  { icon: ClipboardList, title: 'Entrenadores', text: 'Arma convocatorias por fecha, controla asistencia y evalúa a tus jugadores.', step: 'Prepara la próxima fecha de tu plantilla' },
  { icon: UserRound, title: 'Jugadores', text: 'Responde a tus convocatorias y sigue tu propio rendimiento, paso a paso.', step: 'Revisa tu próxima actividad' },
]

// Planes que se venden. El Pro se compra por rol: una persona con varios roles elige el Pro de cada uno.
// Nombre, frase, precio y funciones se leen de la base (Panel admin → Planes); esto es el respaldo si no carga.
// La insignia y el periodo son propios de la portada.
export const plans = [
  {
    code: 'libre',
    name: 'Free',
    price: '0.00',
    period: 'Gratis',
    tagline: 'Para empezar, sin pagar.',
    badge: 'Plan por defecto',
    features: [
      'Calendario y agenda de tu club',
      'Confirmar asistencia',
      '5 actividades al mes, incluidas 2 repetidas',
      '3 rutinas de gimnasio, de hasta 6 ejercicios',
      '10 ejercicios propios',
      'Perfil personal, de equipo y de organización',
    ],
  },
  {
    code: 'atleta_pro',
    name: 'Atleta Pro',
    price: PRO_PRICE,
    period: 'al mes',
    tagline: 'Para jugadores que quieren seguir su rendimiento.',
    badge: 'Para jugadores',
    features: [
      'Actividades personales sin límite',
      'Repetir actividades sin límite',
      'Sincronización con Google Calendar',
      'Recordatorios personalizados (hasta 5 por evento)',
      'Historial de estadísticas y comparar años',
      'Hasta 50 rutinas, de hasta 50 ejercicios',
      'Hasta 300 ejercicios propios',
    ],
  },
  {
    code: 'entrenador_pro',
    name: 'Entrenador Pro',
    price: PRO_PRICE,
    period: 'al mes',
    tagline: 'Para entrenadores con varios equipos a cargo.',
    badge: 'Para entrenadores',
    features: [
      'Actividades personales sin límite',
      'Hasta 3 equipos y eventos de equipo sin límite',
      'Sincronización con Google Calendar',
      'Recordatorios personalizados (hasta 5 por evento)',
    ],
  },
  {
    code: 'team_pro',
    name: 'Equipo Pro',
    price: PRO_PRICE,
    period: 'al mes',
    tagline: 'Para equipos con plantilla, cuotas y temporada completa.',
    badge: 'Para equipos',
    features: [
      'Hasta 3 divisiones y 60 jugadores por división',
      'Hasta 15 personas en cuerpo técnico y directiva',
      'Eventos sin límite, con repetición',
      'Finanzas: presupuesto, estadísticas, comprobantes y patrocinios',
      'Reportes PDF y CSV con tu logotipo',
    ],
  },
]

export const faqs = [
  { q: '¿Necesito pagar para empezar?', a: 'No. Tu cuenta arranca en Free. Cuando lo necesites, pasas a Atleta Pro, Entrenador Pro o Equipo Pro, según tu rol.' },
  { q: '¿Puedo usarla con mi equipo actual?', a: 'Sí. Crea tu equipo, invita a tu plantilla y empieza a convocar desde el mismo día.' },
  { q: '¿Cómo cambio de plan?', a: 'Desde Mi perfil, en la sección Suscripción. Ahí ves tu plan actual y lo que incluye.' },
]

// Disciplinas con su estado. Voleyball y otras futuras no se muestran hasta tener fecha.
export const disciplines = [
  { name: 'Rugby', detail: 'Rugby Sevens', status: 'Disponible', Icon: RugbyBallIcon },
  { name: 'Fútbol', detail: 'Fútbol 8 vs 8', status: 'Disponible', Icon: SoccerBallIcon },
  { name: 'Baloncesto', detail: '3x3', status: 'En camino', Icon: BasketballIcon },
]
