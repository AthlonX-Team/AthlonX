import type { LegacyteamcalendarpageVm } from '../../_hooks/legacy-team-calendar-page-vm';
import { LegacyteamcalendarpageBlock2 } from './block-2';
import { LegacyteamcalendarpageBlock3 } from './block-3';
import { LegacyteamcalendarpageBlock6 } from './block-6';

export function LegacyteamcalendarpageBlock1({ vm }: { vm: LegacyteamcalendarpageVm }) {
  // sin datos
  return (
    <>
      <section className="mx-auto max-w-[1600px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
              
      <LegacyteamcalendarpageBlock2 vm={vm} />
      <LegacyteamcalendarpageBlock3 vm={vm} />
      <LegacyteamcalendarpageBlock6 vm={vm} />
      
            </section>
    </>
  )
}
