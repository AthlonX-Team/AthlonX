'use client'

import { Empty } from './empty';
import { MatchCard } from './match-card';
import { Standings } from './standings';
import { Tournament } from './types';

export function Summary({
  tournament,
  divisions,
}: {
  tournament: Tournament;
  divisions: string[];
}) {
  return (
    <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,.9fr)]">
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-heading text-3xl font-black uppercase">
          Cronograma de partidos
        </h2>
        <p className="mt-1 text-slate-500">
          Próximos encuentros de la jornada.
        </p>
        <div className="mt-5 space-y-3">
          {tournament.fixture.slice(0, 6).map((match, index) => (
            <MatchCard key={`${match.local}-${index}`} match={match} />
          ))}
          {!tournament.fixture.length && <Empty text="El fixture aún no ha sido generado" />}
        </div>
      </article>
      <Standings teams={tournament.teams} divisions={divisions} matches={tournament.fixture} />
    </section>
  );
}
