import { Info, X } from 'lucide-react'
import { Button, FieldLabel, Notice, Segment, inputClass } from '../../../mi-equipo/ui'
import type { AthleteVm } from '../vm'

export function EditorScopeFields({ vm }: { vm: AthleteVm }) {
  const {
    audienceOptions,
    divisions,
    editor,
    filter,
    isMgmt,
    isOrg,
    isTeam,
    items,
    managedTeams,
    orgEventLimit,
    orgEventsUsed,
    orgTeams,
    organization,
    pendingPersonId,
    personQuery,
    plan,
    setEditor,
    setPendingPersonId,
    setPersonQuery,
    team,
  } = vm
  return (
    <>
      {isOrg && organization && (
        <div className="md:col-span-2">
          {orgEventLimit !== null && editor.scope === organization.id && !editor.id && (
            <div className="mb-5">
              <Notice tone="neutral" icon={Info}>
                Plan {plan?.name}: te quedan {Math.max(0, orgEventLimit - orgEventsUsed)} de {orgEventLimit} eventos este mes.
              </Notice>
            </div>
          )}
          <FieldLabel>Calendario</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Segment active={editor.scope === organization.id} label="Organización" disabled={Boolean(editor.id)} onClick={() => setEditor({ ...editor, scope: organization.id })} />
            {orgTeams.map((team) => (
              <Segment key={team.id} active={editor.scope === team.id} label={team.name} disabled={Boolean(editor.id)} onClick={() => setEditor({ ...editor, scope: team.id })} />
            ))}
          </div>
        </div>
      )}
      {isTeam && team && (
        <div className="md:col-span-2">
          {orgEventLimit !== null && !editor.id && (
            <div className="mb-5">
              <Notice tone="neutral" icon={Info}>
                Plan {plan?.name}: te quedan {Math.max(0, orgEventLimit - orgEventsUsed)} de {orgEventLimit} eventos este mes.
              </Notice>
            </div>
          )}
          <FieldLabel>Dirigido a</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Segment active={editor.audience === 'team'} label="Todo el equipo" onClick={() => setEditor({ ...editor, audience: 'team', division: '', personIds: [] })} />
            {divisions.map((d) => (
              <Segment
                key={d.id}
                active={editor.audience === 'division' && editor.division === d.id}
                label={d.name}
                onClick={() => setEditor({ ...editor, audience: 'division', division: d.id, personIds: [] })}
              />
            ))}
            <Segment active={editor.audience === 'staff'} label="Cuerpo técnico" onClick={() => setEditor({ ...editor, audience: 'staff', division: '', personIds: [] })} />
            <Segment
              active={editor.audience === 'person'}
              label="Persona"
              onClick={() => {
                setEditor({ ...editor, audience: 'person', division: '' })
                setPendingPersonId('')
              }}
            />
          </div>
          {editor.audience === 'person' &&
            (() => {
              const people = [...(audienceOptions?.staff ?? []), ...(audienceOptions?.players ?? [])].filter((o, i, all) => all.findIndex((x) => x.user_id === o.user_id) === i)
              const nameOf = (id: string) => people.find((o) => o.user_id === id)?.name ?? 'Persona'
              const query = personQuery.trim().toLowerCase()
              const results = people
                .filter((o) => !editor.personIds.includes(o.user_id))
                .filter((o) => !query || o.name.toLowerCase().includes(query))
                .slice(0, 6)
              return (
                <div className="mt-3 space-y-3">
                  <div>
                    <FieldLabel>Personas seleccionadas</FieldLabel>
                    {editor.personIds.length ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {editor.personIds.map((id) => (
                          <span
                            key={id}
                            className={'inline-flex items-center gap-2 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/10 py-1.5 pl-3 pr-1.5 text-sm ' +
                              'font-semibold text-[var(--ax-text)]'}
                          >
                            {nameOf(id)}
                            <button
                              type="button"
                              aria-label={`Quitar a ${nameOf(id)}`}
                              onClick={() => setEditor({ ...editor, personIds: editor.personIds.filter((x) => x !== id) })}
                              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ax-muted)] hover:bg-[var(--ax-hover)]"
                            >
                              <X size={13} />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-[var(--ax-muted)]">Todavía no hay personas. Busca y agrega.</p>
                    )}
                  </div>
                  <div>
                    <input
                      className={inputClass}
                      placeholder="Buscar jugador, directivo o staff"
                      value={personQuery}
                      onChange={(e) => {
                        setPersonQuery(e.target.value)
                        setPendingPersonId('')
                      }}
                    />
                    <div className="mt-2 flex flex-col gap-1">
                      {results.map((o) => (
                        <button
                          key={o.user_id}
                          type="button"
                          onClick={() => setPendingPersonId(o.user_id)}
                          className={[
                            'cursor-pointer rounded-[10px] px-3 py-2 text-left text-sm',
                            pendingPersonId === o.user_id ? 'bg-[var(--ax-hover)] font-semibold text-[var(--ax-text)]' : 'text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)]',
                          ].join(' ')}
                        >
                          {o.name}
                        </button>
                      ))}
                      {!results.length && <p className="px-3 py-2 text-sm text-[var(--ax-muted)]">No hay más personas con ese nombre.</p>}
                    </div>
                    {pendingPersonId && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5">
                        <span className="text-sm text-[var(--ax-text)]">{nameOf(pendingPersonId)}</span>
                        <Button
                          variant="secondary"
                          onClick={() => {
                            setEditor({ ...editor, personIds: [...editor.personIds, pendingPersonId] })
                            setPendingPersonId('')
                            setPersonQuery('')
                          }}
                        >
                          Agregar a la lista
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )
            })()}
        </div>
      )}
      {!isMgmt && managedTeams.length > 0 && (
        <div className="md:col-span-2">
          <FieldLabel>Calendario</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Segment active={editor.scope === 'personal'} label="Personal" onClick={() => setEditor({ ...editor, scope: 'personal' })} />
            {managedTeams.map((team) => (
              <Segment key={team.id} active={editor.scope === team.id} label={team.name} onClick={() => setEditor({ ...editor, scope: team.id })} />
            ))}
          </div>
        </div>
      )}
    </>
  )
}
