
import Link from 'next/link';
import { upgradeHref } from '../../../organizacion/plan-ui/utils';
import { ButtonLink } from '../../../mi-equipo/ui';
import { panelClass } from '../utils';
import type { AthleteVm } from '../vm';

export function AsideMgmtCard({ vm }: { vm: AthleteVm }) {
  const { googleConnected, isMgmt, orgFlag, plan } = vm
  return (
    <>
            {isMgmt && (
              <div className={panelClass}>
                <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Conexiones</p>
                {!orgFlag('sincronizacion') ? (
                  <div className="mt-3 flex flex-col gap-2.5">
                    <p className="text-[13px] text-[var(--ax-muted)]">Sincronizar con Google y Outlook · Disponible en Pro</p>
                    <ButtonLink href={upgradeHref} variant="secondary">Mejorar plan</ButtonLink>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-1.5 text-sm text-[var(--ax-text)]">
                    <p>Google Calendar · {googleConnected ? <span className="font-semibold text-[var(--ax-accent-text)]">Conectado</span> : 'No conectado'}</p>
                    <p>Outlook · Próximamente</p>
                    <Link href="/mi-perfil?seccion=conexiones" className="mt-1 text-[13px] font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">{googleConnected ? 'Administrar en Mi perfil' : 'Conectar en Mi perfil'}</Link>
                  </div>
                )}
              </div>
            )}
    </>
  )
}
