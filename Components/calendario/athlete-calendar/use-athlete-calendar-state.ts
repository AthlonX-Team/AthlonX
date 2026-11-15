import { useEffect, useMemo, useState } from 'react'
import { type AccountPlan } from '../../../lib/account-plans'
import { PersonalType } from '../personal-types-sheet/types'
import { AudienceOptions, Editor, ManagedTeam, OrgUsage } from '../athlete-calendar/types'
import { groupByDay, startOfDay, type CalendarView, type FeedItem } from '../../../lib/athlete-calendar'
import { teamEventTypes } from './utils'
// Estado y valores derivados del calendario del atleta: se elige por organización, equipo o persona.
export function useAthleteCalendarState({ organization = null, team = null }: { organization?: { id: string; name: string } | null; team?: { id: string; name: string } | null } = {}) {
  const isOrg = organization !== null
  const isTeam = team !== null
  // Organización y cuenta de equipo comparten el modo de gestión (eventos de la cuenta, plan y límites).
  const isMgmt = isOrg || isTeam
  const mgmtId = organization?.id ?? team?.id ?? ''
  const [userId, setUserId] = useState<string | null>(null)
  const [reminderDefaults, setReminderDefaults] = useState<Record<string, number[]>>({})
  const [plan, setPlan] = useState<AccountPlan | null>(null)
  const [orgUsage, setOrgUsage] = useState<OrgUsage | null>(null)
  const [orgTeams, setOrgTeams] = useState<Array<{ id: string; name: string }>>([])
  const [divisions, setDivisions] = useState<Array<{ id: string; name: string }>>([])
  // Estado de Google Calendar: si está conectado en Mi perfil → Conexiones, todo el calendario se sincroniza solo.
  const [googleConnected, setGoogleConnected] = useState<boolean | null>(null)
  const [usage, setUsage] = useState(0)
  const [view, setView] = useState<CalendarView>('mes')
  // Filtro: 'todos', el id de un tipo de evento de la persona, o 'equipos' (solo organización).
  const [filter, setFilter] = useState<string>('todos')
  // Filtro por equipo del calendario unificado de persona: 'todos' o el id de un equipo.
  const [teamFilter, setTeamFilter] = useState<string>('todos')
  const [anchor, setAnchor] = useState(() => startOfDay(new Date()))
  const [items, setItems] = useState<FeedItem[]>([])
  const [audienceOptions, setAudienceOptions] = useState<AudienceOptions | null>(null)
  const [personQuery, setPersonQuery] = useState('')
  // Persona elegida en el buscador, pendiente de agregar a la lista.
  const [pendingPersonId, setPendingPersonId] = useState('')
  // Cambios en vivo: si otra sesión crea, edita o elimina una actividad, o responde a una convocatoria, el calendario se actualiza solo.
  const [selected, setSelected] = useState<FeedItem | null>(null)
  const [editor, setEditor] = useState<Editor | null>(null)
  // Borrador aparcado: si abres otro evento o uno nuevo, lo que estabas escribiendo no se pierde.
  const [parkedDraft, setParkedDraft] = useState<Editor | null>(null)
  const [editorMinimized, setEditorMinimized] = useState(false)
  const [types, setTypes] = useState<PersonalType[]>([])
  const [typesOpen, setTypesOpen] = useState(false)
  const defaultPersonalId = types.find((type) => type.default_key === 'personal')?.id ?? null
  // Al abrir el formulario (nuevo o editar) siempre aparece completo.
  const editorOpen = editor !== null
  useEffect(() => {
    if (editorOpen) setEditorMinimized(false)
  }, [editorOpen, editor?.id])
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const [upcoming, setUpcoming] = useState<FeedItem[]>([])
  const [managedTeams, setManagedTeams] = useState<ManagedTeam[]>([])

  const unlimited = plan?.personal_activity_monthly_limit === null && plan !== null
  const limit = plan?.personal_activity_monthly_limit ?? null
  const orgEventLimit = orgUsage ? (orgUsage.limits?.eventos_mes ?? null) : null
  const orgEventsUsed = orgUsage?.usage?.eventos_mes ?? 0
  const orgFlag = (key: string) => plan?.feature_flags?.[key] === true
  const orgReminderLimit = plan?.limits?.recordatorios_evento ?? null
  // Cuenta personal: Libre permite algunas actividades repetidas (2); Pro y Élite, sin límite.
  const personalRepeatLimit = plan?.limits?.eventos_repetidos ?? null
  const personalRepeatAllowed = unlimited || (personalRepeatLimit ?? 0) > 0
  // Repetir: Free y Pro por cantidad de eventos repetidos (Free: 2); Pro sin límite. La organización necesita además su función.
  const canRepeat = (ed: Editor) => {
    if (!isTeam && !orgFlag('repetir_eventos')) return false
    const lim = orgUsage?.limits?.eventos_repetidos ?? null
    if (lim === null) return true
    const editingRepeat = Boolean(ed.id) && items.some((i) => i.id === ed.id && i.repeat_rule !== 'none')
    return editingRepeat || (orgUsage?.usage?.eventos_repetidos ?? 0) < lim
  }

  const [plantillasSesion, setPlantillasSesion] = useState<Array<{ id: string; name: string; exercises: Array<{ name: string; detail: string }> }>>([])
  const [plantillaElegida, setPlantillaElegida] = useState('')
  const [refrescoEncuesta, setRefrescoEncuesta] = useState(0)

  const defaultTypeId = (category: string) => types.find((type) => type.default_key === category)?.id ?? null
  const typeIdOf = (item: FeedItem) => (item.source === 'personal' && item.type_id ? item.type_id : defaultTypeId(item.event_type))
  // Equipo y organización filtran por sus cuatro categorías; la cuenta personal, por sus tipos.
  const keyOf = (item: FeedItem) => (isMgmt && item.source !== 'personal' ? item.event_type : typeIdOf(item))
  const validFilters = isMgmt ? teamEventTypes.map((type) => type.id as string) : types.map((type) => type.id)
  // Con un equipo elegido se ven sus actividades y los feriados; equipo y organización no usan este filtro.
  const matchesTeam = (item: FeedItem) => isMgmt || teamFilter === 'todos' || item.source === 'holiday' || item.owner_id === teamFilter
  const matchesType = (item: FeedItem) =>
    filter === 'todos' || (filter === 'feriados' ? item.source === 'holiday' : filter === 'equipos' ? item.source === 'team' : keyOf(item) === filter)
  const visible = useMemo(
    () => items.filter((item) => matchesTeam(item) && matchesType(item)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, filter, teamFilter, types, isMgmt]
  )
  const byDay = useMemo(() => groupByDay(visible), [visible])

  return {
    defaultTypeId,
    typeIdOf,
    keyOf,
    validFilters,
    visible,
    byDay,
    organization,
    team,
    plantillasSesion,
    plantillaElegida,
    refrescoEncuesta,
    setPlantillasSesion,
    setPlantillaElegida,
    setRefrescoEncuesta,
    isOrg,
    isTeam,
    isMgmt,
    mgmtId,
    userId,
    setUserId,
    reminderDefaults,
    setReminderDefaults,
    plan,
    setPlan,
    orgUsage,
    setOrgUsage,
    orgTeams,
    setOrgTeams,
    divisions,
    setDivisions,
    googleConnected,
    setGoogleConnected,
    usage,
    setUsage,
    view,
    setView,
    filter,
    setFilter,
    teamFilter,
    setTeamFilter,
    anchor,
    setAnchor,
    items,
    setItems,
    audienceOptions,
    setAudienceOptions,
    personQuery,
    setPersonQuery,
    pendingPersonId,
    setPendingPersonId,
    selected,
    setSelected,
    editor,
    setEditor,
    parkedDraft,
    setParkedDraft,
    editorMinimized,
    setEditorMinimized,
    types,
    setTypes,
    typesOpen,
    setTypesOpen,
    defaultPersonalId,
    editorOpen,
    saving,
    setSaving,
    message,
    setMessage,
    upcoming,
    setUpcoming,
    managedTeams,
    setManagedTeams,
    unlimited,
    limit,
    orgEventLimit,
    orgEventsUsed,
    orgFlag,
    orgReminderLimit,
    personalRepeatLimit,
    personalRepeatAllowed,
    canRepeat,
  }
}
