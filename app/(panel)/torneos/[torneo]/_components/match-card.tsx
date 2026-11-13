'use client'

import { TeamLogo } from './team-logo';
import { FixtureMatch } from './types';
import { timeLabel } from './utils';

export function MatchCard({ match }: { match: FixtureMatch }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4 text-center">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
        <div className="min-w-0 text-center">
          <TeamLogo name={match.local} />
          <p className="mt-2 truncate font-semibold">{match.local}</p>
          <p className="text-xs text-slate-500">{match.division}</p>
        </div>
        <div>
          <p className="font-heading text-2xl font-black italic">VS</p>
          <span className="mt-1 inline-block whitespace-nowrap rounded bg-slate-200 px-3 py-1 text-xs font-bold text-slate-600">
            {timeLabel(match.time)}
          </span>
        </div>
        <div className="min-w-0 text-center">
          <TeamLogo name={match.visitor} />
          <p className="mt-2 truncate font-semibold">{match.visitor}</p>
          <p className="text-xs text-slate-500">{match.division}</p>
        </div>
      </div>
    </div>
  );
}
