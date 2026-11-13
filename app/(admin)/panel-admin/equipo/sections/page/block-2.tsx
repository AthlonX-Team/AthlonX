'use client'

import { Card, CardHeader } from '../../../../../../Components/mi-equipo/ui';
import type { PageVm } from '../../_hooks/page-vm';

export function PageBlock2({ vm }: { vm: PageVm }) {
  // sin datos
  return (
    <>
      <Card>
              <CardHeader id="equipo-permisos" title="Permisos por rol" />
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="text-[11px] uppercase tracking-[.14em] text-[var(--ax-muted)]">
                    <tr>
                      <th className="py-2 font-semibold">Acción</th>
                      <th className="py-2 font-semibold">Propietario</th>
                      <th className="py-2 font-semibold">Administrador</th>
                      <th className="py-2 font-semibold">Colaborador</th>
                    </tr>
                  </thead>
                  <tbody className="text-[var(--ax-text)]">
                    {[
                      ['Ver ingresos, planes, novedades, promociones y sugerencias', '✓', '✓', '○'],
                      ['Ver estadísticas de todas las cuentas', '✓', '✓', '○'],
                      ['Crear cuentas de colaborador', '✓', '✓', '—'],
                      ['Gestionar cuentas de colaborador', '✓', '✓', '—'],
                      ['Crear cuentas de administrador', '✓', '—', '—'],
                      ['Gestionar cuentas de administrador', '✓', '—', '—'],
                    ].map(([action, owner, admin, collab]) => (
                      <tr key={action} className="border-t border-[var(--ax-line)]">
                        <td className="py-3">{action}</td>
                        <td className="py-3">{owner}</td>
                        <td className="py-3">{admin}</td>
                        <td className="py-3">{collab}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-[var(--ax-muted)]">✓ siempre incluido · ○ permiso asignable por el propietario o un administrador · — no incluido</p>
            </Card>
    </>
  )
}
