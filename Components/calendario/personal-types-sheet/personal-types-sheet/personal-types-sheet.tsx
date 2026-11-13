import { GripVertical, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { useLayoutEffect, useRef, useState, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { supabase } from '../../../../lib/supabase';
import { Button, FieldLabel, inputClass } from '../../../mi-equipo/ui';
import { PaletteGrid } from '../palette-grid';
import { PersonalType } from '../types';
import { LONG_PRESS_MS, palette, sheetClass } from '../utils';
import { createPersonaltypessheetPart1 } from './actions/personal-types-sheet/part-1';
import { createPersonaltypessheetPart2 } from './actions/personal-types-sheet/part-2';
import { usePersonaltypessheetState } from './_hooks/use-personal-types-sheet-state';
import { usePersonaltypessheetSync } from './_hooks/use-personal-types-sheet-sync';
import { PersonaltypessheetBlock1 } from './sections/personal-types-sheet/block-1';

export function PersonalTypesSheet({ types, userId, onChanged, onClose }: { types: PersonalType[]; userId: string; onChanged: () => Promise<void>; onClose: () => void }) {
  const estado = usePersonaltypessheetState({ types, userId, onChanged, onClose })
  const r0 = createPersonaltypessheetPart1({ ...estado })
  const r1 = createPersonaltypessheetPart2({ ...estado, ...r0 })
  const todo = { ...estado, ...r0, ...r1 }

  usePersonaltypessheetSync(todo)
  return (
<section role="dialog" aria-modal="false" aria-labelledby="tipos-titulo" className={sheetClass}>
      <PersonaltypessheetBlock1 vm={todo} />
      </section>
  )
}
