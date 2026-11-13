'use client'

import { OvertimePanelProps } from '../types';
import { OvertimeCheck, OvertimeFinished, OvertimeInput, OvertimeRunning } from './rugby-overtime-views'
import { useRugbyOvertime } from './use-rugby-overtime'

export function RugbyOvertimePanel(props: OvertimePanelProps) {
  const vm = useRugbyOvertime(props)
  if (vm.isInOvertime) return <OvertimeRunning vm={vm} />
  if (vm.step === 'check' && vm.isTied) return <OvertimeCheck vm={vm} />
  if (vm.step === 'input') return <OvertimeInput vm={vm} />
  if (vm.step === 'finished') return <OvertimeFinished vm={vm} />
  return null
}
