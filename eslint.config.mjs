import { defineConfig, globalIgnores } from 'eslint/config'
import nextCoreWebVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

// Configuración plana de ESLint 9 con las reglas de Next.js (Core Web Vitals y TypeScript).
// Las reglas heurísticas del compilador de React quedan como aviso: son refactors de diseño
// (efectos que sincronizan estado, refs y valores en render) que se atienden por separado.
// Los errores de orden de hooks (rules-of-hooks) sí bloquean.
export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/immutability': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/static-components': 'warn',
      'react-hooks/preserve-manual-memoization': 'warn',
      'react-hooks/use-memo': 'warn',
      // Las filas de Supabase no están tipadas; tiparlas es un trabajo aparte.
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  globalIgnores(['.next/**', '.open-next/**', '.wrangler/**', '.claude/**', 'out/**', 'build/**', 'next-env.d.ts']),
])
