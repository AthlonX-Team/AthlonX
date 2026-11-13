import type { useMatchesState } from '../../_hooks/use-matches-state';

export function createMatchClockDerived(ctx: ReturnType<typeof useMatchesState>) {
  const { isPaused, matchStatus, running, seconds, matches } = ctx

  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const isFinished = matchStatus === "finished";
  const statusLabel = running
    ? "EN VIVO"
    : isPaused
      ? "PAUSADO"
      : isFinished
        ? "FINALIZADO"
        : "PROGRAMADO";
  const statusClass = running
    ? "border-[#B4FF45] text-[#B4FF45]"
    : isPaused
      ? "border-yellow-300 text-yellow-200"
      : isFinished
        ? "border-slate-500 text-slate-300"
        : "border-white/20 text-slate-300";

  return {
    clock,
    isFinished,
    statusLabel,
    statusClass,
  }
}
