'use client'

import { cx } from '../../mi-equipo/ui';
import { chipTones } from './utils';

export function Chip({ tone = 'neutral', children }: { tone?: keyof typeof chipTones; children: React.ReactNode }) {
  return <span className={cx('inline-flex h-[23px] items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold', chipTones[tone])}>{children}</span>
}

// Pestañas Equipos / Torneos de la sección Equipos.
