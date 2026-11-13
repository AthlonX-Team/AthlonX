'use client'

import { CalendarDays, MapPin } from 'lucide-react';
import { Empty } from './empty';
import { TeamLogo } from './team-logo';
import { FixtureMatch } from './types';
import { timeLabel } from './utils';

export function UpcomingMatches({ matches }: { matches: FixtureMatch[] }) {
  return (
    <section className="mt-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="font-display text-3xl uppercase">Próximos partidos</h2>
          <p className="text-slate-500">Agenda de la siguiente jornada.</p>
        </div>
        <CalendarDays className="text-[#70b719]" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {matches.slice(0, 3).map((match, index) => (
          <article
            key={`${match.local}-${match.visitor}-${index}`}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
              PROGRAMADO
            </span>
            <div className="mt-4 flex items-center justify-between gap-2">
              <div className="min-w-0 text-center">
                <TeamLogo name={match.local} />
                <p className="mt-2 truncate text-sm font-bold">{match.local}</p>
              </div>
              <div className="text-center">
                <p className="font-bold">{timeLabel(match.time)}</p>
                <p className="text-xs text-slate-500">{match.division}</p>
              </div>
              <div className="min-w-0 text-center">
                <TeamLogo name={match.visitor} />
                <p className="mt-2 truncate text-sm font-bold">{match.visitor}</p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
              <span>
                <MapPin className="mr-1 inline" size={15} />
                Cancha principal
              </span>
              <span>Fecha {match.date}</span>
            </div>
            <button
              type="button"
              className="mt-4 w-full rounded-lg border border-[#70b719] px-4 py-2 font-semibold text-[#4c8500] hover:bg-[#e9fbd0]"
            >
              Ver en el cronograma · Próximamente
            </button>
          </article>
        ))}
      </div>
      {!matches.length && <Empty text="El fixture aún no ha sido generado" />}
    </section>
  );
}
