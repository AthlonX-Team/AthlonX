import { supabase } from '../../../../../../lib/supabase';
import type { useMatchesState } from '../../_hooks/use-matches-state';
import type { createMatchClockDerived } from './clock-derived';
import type { createMatchRefresh } from './refresh';

export function createMatchFlowActions(ctx: ReturnType<typeof useMatchesState> & ReturnType<typeof createMatchClockDerived> & ReturnType<typeof createMatchRefresh>) {
  const { finishConfirmation, matchId, period, running, secondsRef, setBusy, setConfirmation, setFinishConfirmation, setIsPaused, setMatchStatus, setPeriod, setRunning, setSyncError, matches, canManage, isFinished } = ctx

  const startMatch = async () => {
    if (!supabase || !matchId) return;
    setBusy(true);
    const startedAt = new Date().toISOString();
    const { error } = await supabase
      .from("matches")
      .update({
        status: "live",
        is_paused: false,
        started_at: startedAt,
        elapsed_seconds: secondsRef.current,
      })
      .eq("id", matchId);

    if (error) {
      setSyncError(error.message);
    } else {
      setRunning(true);
      setIsPaused(false);
      setMatchStatus("live");
      setConfirmation(null);
    }
    setBusy(false);
  };

  const pauseMatch = async () => {
    if (!supabase || !matchId || !running) return;

    setBusy(true);
    const { error } = await supabase
      .from("matches")
      .update({
        is_paused: true,
        elapsed_seconds: secondsRef.current,
        started_at: null,
      })
      .eq("id", matchId);

    if (error) {
      setSyncError(error.message);
    } else {
      setRunning(false);
      setIsPaused(true);
      setMatchStatus("live");
    }

    setBusy(false);
  };

  const changePeriod = async (
    nextPeriod: "first_half" | "second_half",
  ) => {
    if (!supabase || !matchId || !canManage || isFinished) return;

    setPeriod(nextPeriod);
    setBusy(true);
    const { error } = await supabase
      .from("matches")
      .update({ period: nextPeriod })
      .eq("id", matchId);

    if (error) {
      setSyncError(error.message);
    }

    setBusy(false);
  };

  const finishMatch = async () => {
    if (!supabase || !matchId || finishConfirmation !== "Confirmar") return;
    setBusy(true);
    const { error } = await supabase
      .from("matches")
      .update({
        status: "finished",
        is_paused: false,
        finished_at: new Date().toISOString(),
        elapsed_seconds: secondsRef.current,
        started_at: null,
      })
      .eq("id", matchId);

    if (error) {
      setSyncError(error.message);
    } else {
      setRunning(false);
      setIsPaused(false);
      setMatchStatus("finished");
      setConfirmation(null);
      setFinishConfirmation("");
    }
    setBusy(false);
  };

  return {
    startMatch,
    pauseMatch,
    changePeriod,
    finishMatch,
  }
}
