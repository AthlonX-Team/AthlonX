'use client'

import { initials, logoFor } from './utils';

export function TeamLogo({ name, logo }: { name: string; logo?: string | null }) {
  const src = logo || logoFor(name);
  return src ? (
    <img
      src={src}
      alt={`Logo de ${name}`}
      className="mx-auto h-24 w-24 object-contain"
    />
  ) : (
    <span className="mx-auto flex h-24 w-24 items-center justify-center text-2xl font-bold text-[#70b719]">
      {initials(name)}
    </span>
  );
}
