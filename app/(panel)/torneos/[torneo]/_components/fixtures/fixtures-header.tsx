
import { Empty } from '../empty';
import type { FixturesVm } from '../../_hooks/fixtures-vm';

export function FixturesHeader({ vm }: { vm: FixturesVm }) {
  const { canManage, fixtureDates, fixtureMatches } = vm
  return (
    <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-3xl font-black uppercase">Fixtures</h2>
            <p className="mt-1 text-slate-500">Configura el calendario y crea los partidos oficiales.</p>
          </div>
          {fixtureDates.length > 0 && (
            <span className="rounded-full bg-[#e9fbd0] px-3 py-1 text-sm font-bold text-[#4c8500]">
              {fixtureMatches.length} partidos registrados
            </span>
          )}
        </div>

        {!canManage && !fixtureDates.length && <div className="mt-5"><Empty text="El fixture aún no ha sido generado" /></div>}
    </>
  )
}
