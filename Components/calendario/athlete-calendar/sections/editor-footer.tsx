
import { Button } from '../../../mi-equipo/ui';
import type { AthleteVm } from '../vm';

export function EditorFooter({ vm }: { vm: AthleteVm }) {
  const { isMgmt, saveEditor, saving } = vm
  return (
    <>
            <div className="flex justify-end gap-3 md:col-span-2">
              <Button variant="primary" disabled={saving} onClick={() => void saveEditor()}>{saving ? 'Guardando…' : isMgmt ? 'Guardar evento' : 'Guardar actividad'}</Button>
            </div>
    </>
  )
}
