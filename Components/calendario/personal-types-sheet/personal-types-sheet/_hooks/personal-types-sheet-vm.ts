import type { usePersonaltypessheetState } from './use-personal-types-sheet-state';
import type { createPersonaltypessheetPart1 } from '../actions/personal-types-sheet/part-1';
import type { createPersonaltypessheetPart2 } from '../actions/personal-types-sheet/part-2';

// Objeto con estado, acciones y derivados de personal-types-sheet.
export type PersonaltypessheetVm = ReturnType<typeof usePersonaltypessheetState> & ReturnType<typeof createPersonaltypessheetPart1> & ReturnType<typeof createPersonaltypessheetPart2>;
