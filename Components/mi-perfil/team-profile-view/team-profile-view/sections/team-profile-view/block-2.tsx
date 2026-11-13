import { formatLastAccess, formatLongDate } from '../../../../../../lib/mi-perfil/utils-2';
import { Card, CardRow, FieldGrid, Hint, ReadValue } from '../../../../ui';
import { DeleteAccountCard, SessionCard } from '../../../../delete-account-card';
import { PlanCard } from '../../../../plan-card';
import type { TeamprofileviewVm } from '../../_hooks/team-profile-view-vm';

export function TeamprofileviewBlock2({ vm }: { vm: TeamprofileviewVm }) {
  const { team, section, meta, description } = vm
  return (
    <>
      {section === 'cuenta' && (
              <>
                <PlanCard accountType="equipo" accountId={team.id} />
                <Card title="Datos de la cuenta" description="Información de acceso. Solo el dueño de la cuenta la ve.">
                  <FieldGrid>
                    <ReadValue label="Correo de acceso" value={meta.email} />
                    <ReadValue label="Tipo de cuenta" value="Equipo" />
                    <ReadValue label="Código AthlonX" value={team.athlonxCode} copyable />
                    <ReadValue label="Divisiones" value={`${team.divisions.length} ${team.divisions.length === 1 ? 'división' : 'divisiones'}`} />
                    <ReadValue label="Último acceso" value={formatLastAccess(meta.lastSignInAt)} />
                    <ReadValue label="Creado el" value={formatLongDate(meta.createdAt)} />
                  </FieldGrid>
                  <Hint>El código AthlonX identifica al equipo y no se puede cambiar.</Hint>
                </Card>
                <CardRow>
                  <SessionCard />
                  <DeleteAccountCard warning='Se borran el perfil y los datos del equipo. Los torneos que comparte con otros equipos u organizaciones no se eliminan: seguirán con el nombre "Equipo eliminado".' />
                </CardRow>
              </>
            )}
    </>
  )
}
