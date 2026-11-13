import { Heart, Brain, ArrowRightLeft, Square } from 'lucide-react';
import { IndicatorType, MatchEventRecord, ScoreAction } from '../../_components/types';
import { isIndicatorType } from '../../_components/utils';
import type { useMatchesState } from '../../_hooks/use-matches-state';
import type { createMatchClockDerived } from './clock-derived';
import type { createMatchRefresh } from './refresh';
import type { createMatchFlowActions } from './flow-actions';
import type { createMatchScoreActions } from './score-actions';

export function createMatchRenderHelpers(ctx: ReturnType<typeof useMatchesState> & ReturnType<typeof createMatchClockDerived> & ReturnType<typeof createMatchRefresh> & ReturnType<typeof createMatchFlowActions> & ReturnType<typeof createMatchScoreActions>) {
  const { away, eventRows, home, running, setPendingScore, matches, canManage } = ctx

  const actionButton = (
    side: "home" | "away",
    action: ScoreAction,
    label: string,
  ) => canManage && running ? (
    <button
      type="button"
      onClick={() => setPendingScore({ side, action })}
      className="rounded-lg border border-[#70b719] px-3 py-2 text-xs font-bold text-[#4c8500] hover:bg-[#e9fbd0]"
    >
      + {label}
    </button>
  ) : null;

  const renderIndicatorIcon = (type: IndicatorType | "change") => {
    if (type === "yellow_card") return <Square size={14} fill="#facc15" className="text-yellow-400" />;
    if (type === "red_card") return <Square size={14} fill="#ef4444" className="text-red-500" />;
    if (type === "injured") return <Heart size={15} className="text-red-500" />;
    if (type === "concussion") return <Brain size={15} className="text-orange-400" />;
    return <ArrowRightLeft size={15} className="text-white" />;
  };

  const indicatorLabel = (type: IndicatorType | "change") => ({
    yellow_card: "Tarjeta amarilla",
    red_card: "Tarjeta roja",
    injured: "Jugador lesionado",
    concussion: "Conmoción cerebral",
    change: "Solicitud de cambio",
  }[type]);

  const playerIndicators = (playerId: string) =>
    eventRows.filter(
      (
        event,
      ): event is MatchEventRecord & { eventType: IndicatorType } =>
        event.playerId === playerId && isIndicatorType(event.eventType),
    );

  return {
    actionButton,
    renderIndicatorIcon,
    indicatorLabel,
    playerIndicators,
  }
}
