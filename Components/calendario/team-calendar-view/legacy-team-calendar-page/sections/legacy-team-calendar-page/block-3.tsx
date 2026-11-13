import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm';
import { LegacyteamcalendarpageBlock4 } from './block-4';
import { LegacyteamcalendarpageBlock5 } from './block-5';

export function LegacyteamcalendarpageBlock3({ vm }: { vm: LegacyteamcalendarpageVm }) {
  // sin datos
  return (
    <>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                
      <LegacyteamcalendarpageBlock4 vm={vm} />
      <LegacyteamcalendarpageBlock5 vm={vm} />
      
              </div>
    </>
  )
}
