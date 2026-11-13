import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm';

export function LegacyteamcalendarpageBlock6({ vm }: { vm: LegacyteamcalendarpageVm }) {
  const { teams, organizations, loading } = vm
  return (
    <>
      {!loading && !teams.length && !organizations.length && (
                <div className="mt-6 rounded-2xl border border-dashed border-[#31556b] bg-[#0b1d2c] p-8 text-center text-sm leading-6 text-slate-400">
                  Esta cuenta todavía no está vinculada a un equipo u organización. Cuando aceptes una vinculación, sus actividades aparecerán aquí.
                </div>
              )}
    </>
  )
}
