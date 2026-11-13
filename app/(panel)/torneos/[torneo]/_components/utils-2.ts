'use client'

import { PlannedMatch, RoundRobinPair, Team } from './types';

export function buildAutomaticFixturePlan(
  teams: Team[],
  totalDates: number,
  matchesPerDate: number,
): PlannedMatch[] {
  const pairs: RoundRobinPair[] = [];
  const divisions = Array.from(new Set(teams.map((team) => team.division)));

  for (const division of divisions) {
    const divisionTeams = seededShuffle(
      teams.filter((team) => team.division === division && team.id),
      division,
    );
    if (divisionTeams.length < 2) continue;

    const rotation: (Team | null)[] = [...divisionTeams];
    if (rotation.length % 2 !== 0) rotation.push(null);
    const rounds = rotation.length - 1;

    for (let round = 0; round < rounds; round += 1) {
      for (let index = 0; index < rotation.length / 2; index += 1) {
        const local = rotation[index];
        const visitor = rotation[rotation.length - 1 - index];
        if (local && visitor) {
          pairs.push({ round, division, local, visitor });
        }
      }

      const fixed = rotation[0];
      const moving = rotation.slice(1);
      moving.unshift(moving.pop() ?? null);
      rotation.splice(0, rotation.length, fixed, ...moving);
    }
  }

  if (!pairs.length) return [];

  const plan: PlannedMatch[] = [];
  const pairUsage = new Map<string, number>();
  let pairIndex = 0;

  for (let date = 1; date <= totalDates; date += 1) {
    let previousPair: RoundRobinPair | null = null;

    for (let matchNumber = 0; matchNumber < matchesPerDate; matchNumber += 1) {
      const restedPairs = pairs.filter((pair) => {
        if (!previousPair) return true;
        return !sameTeamInPair(pair, previousPair);
      });
      const candidates = restedPairs.length ? restedPairs : pairs;
      const minimumUsage = Math.min(
        ...candidates.map((pair) => pairUsage.get(pairKey(pair)) ?? 0),
      );
      const balancedCandidates = candidates.filter(
        (pair) => (pairUsage.get(pairKey(pair)) ?? 0) === minimumUsage,
      );
      const selected = seededShuffle(
        balancedCandidates.length ? balancedCandidates : candidates,
        `${date}-${matchNumber}-${pairIndex}`,
      )[0] ?? pairs[pairIndex % pairs.length];

      const shouldSwapSides = date % 2 === 0;
      plan.push({
        date,
        division: selected.division,
        local: shouldSwapSides ? selected.visitor : selected.local,
        visitor: shouldSwapSides ? selected.local : selected.visitor,
      });

      pairUsage.set(pairKey(selected), (pairUsage.get(pairKey(selected)) ?? 0) + 1);
      previousPair = selected;
      pairIndex += 1;
    }
  }

  return plan;
}
export function pairKey(pair: RoundRobinPair) {
  return [pair.local.id, pair.visitor.id].sort().join(":");
}
export function sameTeamInPair(first: RoundRobinPair, second: RoundRobinPair) {
  const firstTeams = new Set([first.local.id, first.visitor.id]);
  return firstTeams.has(second.local.id) || firstTeams.has(second.visitor.id);
}
export function seededShuffle<T>(items: T[], seed: string): T[] {
  const result = [...items];
  let value = Array.from(seed).reduce((hash, character) => ((hash << 5) - hash + character.charCodeAt(0)) | 0, 0);
  for (let index = result.length - 1; index > 0; index -= 1) {
    value = (value * 1664525 + 1013904223) | 0;
    const target = Math.abs(value) % (index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}
export function calendarDateForFixture(startDate: string | undefined, dateNumber: number) {
  if (!startDate) return null;
  const date = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  date.setDate(date.getDate() + dateNumber - 1);
  return date.toISOString().slice(0, 10);
}
export function calendarDateLabel(calendarDate?: string | null) {
  if (!calendarDate) return "Fecha por definir";

  const date = new Date(`${calendarDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Fecha por definir";

  return date.toLocaleDateString("es-PA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
