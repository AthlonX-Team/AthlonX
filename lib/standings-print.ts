export type { PrintDivision, PrintDocument, PrintOptions, PrintStandingRow, ResultLetter } from './standings-print/types';
export { compactHtml, officialHtml, openPrintWindow } from './standings-print/utils-2';
export { shareImage } from './standings-print/utils-4/utils';
export { downloadBlob } from './standings-print/utils-5';
export { escapeHtml, initialsOf, pageFonts, signed } from './standings-print/utils';

// Documentos de la tabla de posiciones: PDF oficial (una hoja por división),
// PDF compacto (todas las divisiones seguidas) e imagen para compartir (1080 × 1350).
// Replica los diseños de Figma (página "Claude", fila "PDF · Tabla de posiciones").
