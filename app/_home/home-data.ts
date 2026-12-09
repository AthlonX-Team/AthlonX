import { BarChart3, CalendarCheck, ClipboardList, Trophy, UserRound, Users, Wallet } from 'lucide-react'
import { BasketballIcon, RugbyBallIcon, SoccerBallIcon } from '../../Components/sport-icons'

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


export const faqs: Array<{ q: string; a: string; link?: { href: string; label: string } }> = [
  { q: '¿Necesito pagar para empezar?', a: 'No. Tu cuenta arranca en Free. Cuando lo necesites, pasas a Atleta Pro, Entrenador Pro o Equipo Pro, según tu rol.' },
  { q: '¿Puedo usarla con mi equipo actual?', a: 'Sí. Crea tu equipo, invita a tu plantilla y empieza a convocar desde el mismo día.' },
  { q: '¿Cómo cambio de plan?', a: 'Desde Mi perfil, en la sección Suscripción. Ahí ves tu plan actual y lo que incluye.' },
  {
    q: '¿Cómo se puntúan los tests físicos?',
    a: 'Cada test tiene una meta (100 puntos) y un piso (0 puntos) según el sexo y la edad. La rúbrica la hicimos nosotros y la aprobaron coaches; no está avalada por ninguna institución gubernamental ni independiente.',
    link: { href: '/tests-fisicos', label: 'Ver la rúbrica completa' },
  },
]

// Disciplinas con su estado. Voleyball y otras futuras no se muestran hasta tener fecha.
export const disciplines = [
  { name: 'Rugby', detail: 'Rugby Sevens', status: 'Disponible', Icon: RugbyBallIcon },
  { name: 'Fútbol', detail: 'Fútbol 5 vs 5 y 8 vs 8', status: 'Disponible', Icon: SoccerBallIcon },
  { name: 'Baloncesto', detail: '3x3', status: 'En camino', Icon: BasketballIcon },
]
