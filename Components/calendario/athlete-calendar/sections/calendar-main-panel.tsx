
import type { AthleteVm } from '../vm';

export function CalendarMainPanel({ vm }: { vm: AthleteVm }) {
  const { renderBody } = vm
  return (
    <>
            <div className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-0">
              <div className="p-3">{renderBody()}</div>
            </div>
    </>
  )
}
