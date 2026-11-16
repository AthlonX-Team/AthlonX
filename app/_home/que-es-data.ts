import { BarChart3, Building2, CalendarDays, Dumbbell, HeartPulse, Trophy, UsersRound, Volleyball, Wallet } from 'lucide-react'
import { BasketballIcon, RugbyBallIcon, SoccerBallIcon } from '../../Components/sport-icons'

// Lo que AthlonX sostiene en una sola plataforma, según lo que hoy existe en el panel.
export const pillars = [
  { title: 'Competencia', text: 'Torneos oficiales y rápidos: divisiones, fixtures, partidos, tablas y convocatorias por fecha.' },
  { title: 'Equipo', text: 'Plantillas, cargos, asistencia a cada actividad, cuotas y un calendario con todos tus equipos.' },
  { title: 'Rendimiento', text: 'Ficha técnica con tests por atributo, estadísticas de partidos, carga y salud de los jugadores.' },
]

export const modules = [
  { icon: Trophy, title: 'Torneos y partidos', text: 'Crea ligas y eventos, arma los fixtures y registra los resultados.' },
  { icon: UsersRound, title: 'Mi equipo', text: 'Plantilla, cargos, convocatorias y la vista de cada equipo según tu rol.' },
  { icon: CalendarDays, title: 'Calendario', text: 'Las actividades de todos tus equipos en un solo lugar, con filtro por equipo.' },
  { icon: BarChart3, title: 'Estadísticas', text: 'Ficha técnica con tests por atributo, radar y evolución de cada jugador.' },
  { icon: Dumbbell, title: 'Entrenamientos', text: 'Sesiones y seguimiento del trabajo del equipo.' },
  { icon: HeartPulse, title: 'Carga y salud', text: 'Lesiones y disponibilidad, visibles solo para quien tiene permiso.' },
  { icon: Wallet, title: 'Finanzas', text: 'Cuotas, movimientos y presupuesto de cada equipo.' },
  { icon: Building2, title: 'Organizaciones', text: 'Equipos afiliados, participantes y la administración de la organización.' },
]

export const audiences = ['Jugadores', 'Entrenadores', 'Directivos', 'Staff de apoyo', 'Organizadores y árbitros']

// Disciplinas con su icono. El estado indica lo que ya está disponible.
export const disciplines = [
  { name: 'Rugby', detail: 'Rugby Sevens', status: 'Disponible', Icon: RugbyBallIcon },
  { name: 'Fútbol', detail: 'Fútbol 8 vs 8', status: 'Disponible', Icon: SoccerBallIcon },
  { name: 'Baloncesto', detail: '3x3', status: 'En desarrollo', Icon: BasketballIcon },
  { name: 'Voleibol', detail: 'Próximamente', status: 'Futura disciplina', Icon: Volleyball },
]
