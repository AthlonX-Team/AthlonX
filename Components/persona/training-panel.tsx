'use client'

import { Dumbbell } from 'lucide-react'
import type { ReactNode } from 'react'
import { Notice, PageHeader, Segment } from '../mi-equipo/ui'
import { PersonaShell } from './persona-ui'
import { PersonaViewSwitcher } from '../persona-view-switcher'
import { SessionForm } from './training/session-form'
import { SessionList } from './training/session-list'
import { useTrainingPanel } from './training/use-training-panel'

// Marco de la pestaña de Entrenamiento: la página ya pone el marco y el conmutador de rol.
function MarcoIncrustado({ children }: { children: ReactNode }) {
  return <div className="grid gap-5">{children}</div>
}

// Entrenamientos (Free): el entrenador planifica sesiones, plantillas y asigna por división; el atleta responde.
// `incrustado` lo usa la pestaña de Entrenamiento: sin marco propio ni conmutador de rol.
export function TrainingPanel({ incrustado = false }: { incrustado?: boolean } = {}) {
  const vm = useTrainingPanel()
  const Marco = incrustado ? MarcoIncrustado : PersonaShell

  return (
    <Marco>
      {!incrustado && <PersonaViewSwitcher active={vm.role === 'entrenador' ? 'entrenador' : 'atleta'} />}
      {!incrustado && (
        <PageHeader
          title="Entrenamientos"
          description={vm.isCoach ? 'Planifica sesiones, ejercicios y plantillas, y asígnalas a tu división.' : 'Los entrenamientos que te asigna tu entrenador. Confirma si vas a cada uno.'}
        />
      )}
      {vm.error && (
        <Notice tone="danger" icon={Dumbbell}>
          {vm.error}
        </Notice>
      )}
      {vm.message && (
        <Notice tone="success" icon={Dumbbell}>
          {vm.message}
        </Notice>
      )}
      {vm.teams.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Equipo">
          {vm.teams.map((t) => (
            <Segment
              key={t.id}
              active={t.teamId === vm.teamId}
              label={t.name}
              onClick={() => {
                vm.setTeamId(t.teamId as string)
                vm.setRole(t.role === 'entrenador' ? 'entrenador' : 'atleta')
              }}
            />
          ))}
        </div>
      )}

      {vm.isCoach && <SessionForm vm={vm} />}

      <SessionList
        sessions={vm.sessions}
        divisions={vm.divisions}
        isCoach={vm.isCoach}
        myResponse={vm.myResponse}
        countFor={vm.countFor}
        onRespond={vm.respond}
        onEdit={vm.editarSesion}
        onRemove={vm.removeSession}
        onOpenPlan={vm.abrirPlan}
      />
    </Marco>
  )
}
