import { BasketballIcon, RugbyBallIcon, SoccerBallIcon } from '../../../Components/sport-icons'
import { Volleyball } from 'lucide-react'

export const problems = [
  'Confusión en horarios',
  'Fixtures duplicados',
  'Errores en los equipos',
  'Cambios difíciles de comunicar',
  'Resultados desactualizados',
  'Problemas con las canchas',
  'Tablas de posiciones incorrectas',
]
export const pillars = [
  { title: 'Planificación', text: 'Configura el torneo, sus divisiones, equipos, jugadores y fixtures.' },
  { title: 'Operación', text: 'Asigna canchas y horarios, y registra eventos y resultados del partido.' },
  { title: 'Seguimiento', text: 'Actualiza tablas, estadísticas y llaves, y genera reportes en PDF.' },
]
export const formats = [
  {
    title: 'Torneo oficial',
    text: 'Para ligas y competencias institucionales.',
    items: ['Equipos y jugadores registrados', 'Plantillas oficiales y perfiles deportivos', 'Historial de participación'],
  },
  {
    title: 'Torneo rápido',
    text: 'Para armar una competencia sin registro previo.',
    items: ['Equipos y jugadores cargados manualmente', 'No requiere que todos estén registrados', 'Ideal para torneos informales o de un día'],
  },
]

// Cada disciplina lleva su icono. El icono usa la altura del texto y el ancho automático.
export const disciplines = [
  { name: 'Rugby', detail: 'Rugby Sevens', status: 'Disponible', Icon: RugbyBallIcon },
  { name: 'Fútbol', detail: 'Fútbol 8 vs 8', status: 'Disponible', Icon: SoccerBallIcon },
  { name: 'Baloncesto', detail: '3x3', status: 'En desarrollo', Icon: BasketballIcon },
  { name: 'Voleibol', detail: 'Próximamente', status: 'Futura disciplina', Icon: Volleyball },
]
export const roadmap = [
  { title: 'Hoy', items: ['Torneos oficiales y rápidos', 'Fixtures, partidos y tablas', 'Reportes en PDF'] },
  { title: 'Próximamente', items: ['Rankings nacionales y por categorías', 'Estadísticas de atleta y equipo', 'Calendarios y comunicaciones deportivas'] },
  { title: 'Siguiente etapa', items: ['Aplicación móvil', 'Consulta de calendarios y resultados desde cualquier lugar', 'Seguimiento de competencias en tiempo real'] },
]

// Encabezado de sección reutilizable: etiqueta en verde y título grande.
