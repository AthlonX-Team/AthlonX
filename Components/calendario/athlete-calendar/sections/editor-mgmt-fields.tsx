
import { ReminderEditor } from '../../reminder-editor';
import { LockedFeature } from '../../../organizacion/plan-ui/locked-feature';
import { FieldLabel, Segment, inputClass } from '../../../mi-equipo/ui';
import type { AthleteVm } from '../vm';

export function EditorMgmtFields({ vm }: { vm: AthleteVm }) {
  const { canRepeat, editor, isMgmt, isTeam, limit, mgmtId, orgReminderLimit, orgUsage, personalRepeatAllowed, personalRepeatLimit, plan, setEditor, unlimited, usage } = vm
  return (
    <>
            {isMgmt && editor.scope === mgmtId && (
              <>
                <div className="md:col-span-2">
                  <FieldLabel>Repetir</FieldLabel>
                  {canRepeat(editor) ? (
                    <>
                      <div className="flex flex-wrap gap-2">
                        <Segment active={editor.repeat === 'none'} label="No se repite" onClick={() => setEditor({ ...editor, repeat: 'none' })} />
                        <Segment active={editor.repeat === 'weekly'} label="Cada semana" onClick={() => setEditor({ ...editor, repeat: 'weekly' })} />
                        <Segment active={editor.repeat === 'monthly'} label="Cada mes" onClick={() => setEditor({ ...editor, repeat: 'monthly' })} />
                      </div>
                      {editor.repeat !== 'none' && (
                        <label className="mt-3 block">
                          <FieldLabel>Repetir hasta (vacío = sin fin)</FieldLabel>
                          <input className={inputClass} type="date" value={editor.repeatUntil} onChange={(e) => setEditor({ ...editor, repeatUntil: e.target.value })} />
                        </label>
                      )}
                      {isMgmt && orgUsage?.limits?.eventos_repetidos != null && (
                        <p className="mt-2 text-xs text-[var(--ax-muted)]">Plan {plan?.name}: {orgUsage.usage?.eventos_repetidos ?? 0} de {orgUsage.limits.eventos_repetidos} evento repetido en uso.</p>
                      )}
                    </>
                  ) : <LockedFeature label={isTeam ? `Tu plan permite ${orgUsage?.limits?.eventos_repetidos ?? 1} evento repetido` : 'Repetir eventos'} />}
                </div>
                <div className="md:col-span-2">
                  <FieldLabel>Recordatorios</FieldLabel>
                  <ReminderEditor
                    rules={editor.reminders}
                    onChange={(reminders) => setEditor({ ...editor, reminders })}
                    limit={orgReminderLimit}
                    limitNote={orgReminderLimit === null ? 'Recordatorios sin límite por evento.' : undefined}
                  />
                </div>
              </>
            )}
            {!isMgmt && editor.scope === 'personal' && (
              <>
            <div className="md:col-span-2">
              <FieldLabel>Repetir</FieldLabel>
              {personalRepeatAllowed ? (
                <div className="flex flex-wrap gap-2">
                  <Segment active={editor.repeat === 'none'} label="No se repite" onClick={() => setEditor({ ...editor, repeat: 'none' })} />
                  <Segment active={editor.repeat === 'weekly'} label="Cada semana" onClick={() => setEditor({ ...editor, repeat: 'weekly' })} />
                  <Segment active={editor.repeat === 'monthly'} label="Cada mes" onClick={() => setEditor({ ...editor, repeat: 'monthly' })} />
                </div>
              ) : (
                <p className="text-sm text-[var(--ax-muted)]">Repetir actividades es parte del plan Pro.</p>
              )}
              {!unlimited && personalRepeatAllowed && (
                <p className="mt-2 text-xs text-[var(--ax-muted)]">Plan {plan?.name}: hasta {personalRepeatLimit} actividades repetidas, dentro de tus {limit} del mes.</p>
              )}
              {personalRepeatAllowed && editor.repeat !== 'none' && (
                <label className="mt-3 block">
                  <FieldLabel>Repetir hasta (vacío = sin fin)</FieldLabel>
                  <input className={inputClass} type="date" value={editor.repeatUntil} onChange={(e) => setEditor({ ...editor, repeatUntil: e.target.value })} />
                </label>
              )}
            </div>

            <div className="md:col-span-2">
              <FieldLabel>Recordatorios</FieldLabel>
              <ReminderEditor
                rules={editor.reminders}
                onChange={(reminders) => setEditor({ ...editor, reminders })}
                limit={unlimited ? null : 1}
                limitNote={unlimited ? undefined : 'Plan Libre: 1 recordatorio por actividad.'}
              />
            </div>

              </>
            )}
    </>
  )
}
