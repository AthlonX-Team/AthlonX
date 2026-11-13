
import { FieldLabel, inputClass } from '../../../mi-equipo/ui';
import type { AthleteVm } from '../vm';

export function EditorDetailsFields({ vm }: { vm: AthleteVm }) {
  const { editor, plan, plantillaElegida, plantillasSesion, setEditor, setPlantillaElegida, team } = vm
  return (
    <>
            <label className="block md:col-span-2">
              <FieldLabel>Título</FieldLabel>
              <input className={inputClass} value={editor.title} onChange={(e) => setEditor({ ...editor, title: e.target.value })} />
            </label>
            <label className="block">
              <FieldLabel>Fecha</FieldLabel>
              <input className={inputClass} type="date" value={editor.date} onChange={(e) => setEditor({ ...editor, date: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <FieldLabel>Inicio</FieldLabel>
                <input className={inputClass} type="time" value={editor.start} onChange={(e) => setEditor({ ...editor, start: e.target.value })} />
              </label>
              <label className="block">
                <FieldLabel>Fin</FieldLabel>
                <input className={inputClass} type="time" value={editor.end} onChange={(e) => setEditor({ ...editor, end: e.target.value })} />
              </label>
            </div>
            <label className="block md:col-span-2">
              <FieldLabel>Lugar</FieldLabel>
              <input className={inputClass} value={editor.location} onChange={(e) => setEditor({ ...editor, location: e.target.value })} />
            </label>
            <label className="block md:col-span-2">
              <FieldLabel>Descripción</FieldLabel>
              <textarea className={`${inputClass} min-h-24 py-3`} value={editor.description} onChange={(e) => setEditor({ ...editor, description: e.target.value })} />
            </label>

            {/* Enlazar una sesión ya preparada evita repetir el plan en Entrenamiento. */}
            {team && !editor.id && plantillasSesion.length > 0 && (
              <label className="block md:col-span-2">
                <FieldLabel>Enlazar una sesión (opcional)</FieldLabel>
                <select className={inputClass} value={plantillaElegida} onChange={(e) => setPlantillaElegida(e.target.value)}>
                  <option value="">Sin sesión</option>
                  {plantillasSesion.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <span className="mt-1 block text-xs text-[var(--ax-muted)]">Usa una de tus plantillas de sesión. Se crea ya enlazada a esta actividad y el equipo la verá en Entrenamiento.</span>
              </label>
            )}

    </>
  )
}
