'use client'

import { ArrowLeft, Check, CircleAlert, Pencil, X } from 'lucide-react'
import { Badge, Button, Notice } from '../../../../../Components/mi-equipo/ui'
import { SaveBar, StatTile, StatusBadge, TournamentHero, TournamentTabs, defaultMeta, sportOf, SaveBarItem } from '../../../../../Components/torneo/ui'
import { useTournamentData } from './_hooks/use-tournament-data'
import { buildTournamentVm } from './_actions/tournament-vm'
import { TournamentHeader } from './_components/tournament-header'
import { TournamentSectionsA } from './_components/tournament-sections-a'
import { TournamentSectionsB } from './_components/tournament-sections-b'
import { TournamentShell, PlayerNumberRequestModal } from './_components/modals-and-shell'

export default function PublicTournamentPage() {
  const estado = useTournamentData()
  const { loading, error, data } = estado

  if (loading)
    return (
      <TournamentShell>
        <div aria-busy="true" aria-label="Cargando torneo" className="space-y-5">
          <div className="h-[120px] animate-pulse rounded-2xl bg-[var(--ax-surface-raised)] sm:h-[200px] sm:rounded-[20px]" />
          <div className="flex gap-5 px-4 sm:px-6">
            <div className="-mt-10 h-[76px] w-[76px] shrink-0 animate-pulse rounded-[14px] bg-[var(--ax-surface)] ring-4 ring-[var(--ax-bg)] sm:-mt-16 sm:h-[120px] sm:w-[120px]" />
            <div className="flex-1 space-y-3 pt-3">
              <div className="h-4 w-40 animate-pulse rounded-md bg-[var(--ax-surface-raised)]" />
              <div className="h-8 w-72 max-w-full animate-pulse rounded-md bg-[var(--ax-surface-raised)]" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-[104px] animate-pulse rounded-[14px] bg-[var(--ax-surface)]" />
            ))}
          </div>
        </div>
      </TournamentShell>
    )
  if (error || !data?.tournament)
    return (
      <TournamentShell>
        <Notice tone="danger" icon={CircleAlert}>
          {error || 'Este torneo no está disponible.'}
        </Notice>
      </TournamentShell>
    )
  if (data.tournament.discipline?.code === 'baloncesto' && data.tournament.modality?.code !== '3x3')
    return (
      <TournamentShell>
        <Notice icon={CircleAlert}>La gestión de baloncesto está disponible para la modalidad 3x3. Esta modalidad todavía no tiene reglas habilitadas.</Notice>
      </TournamentShell>
    )

  const vm = buildTournamentVm(estado)

  const {
    confirmOperations,
    confirmSave,
    generalItems,
    message,
    numberRequest,
    operationItems,
    pendingChanges,
    pendingOperations,
    requestPlayerNumber,
    savingOperations,
    setMessage,
    setNumberRequest,
    setPendingChanges,
    setPendingDivisionNames,
    setPendingOperations,
    setShowOperationSave,
    showOperationSave,
  } = vm
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:ml-64 lg:px-10">
      <div className="mx-auto max-w-6xl space-y-5">
        <TournamentHeader vm={vm} />
        <TournamentSectionsA vm={vm} />
        <TournamentSectionsB vm={vm} />
        {pendingChanges && Object.keys(pendingChanges).length > 0 && (
          <div className="ax-v2">
            <SaveBar
              key="general"
              initiallyConfirming
              items={generalItems}
              error={message}
              onDiscard={() => {
                setPendingChanges(null)
                setPendingDivisionNames(null)
                setMessage('')
              }}
              onConfirm={confirmSave}
            />
          </div>
        )}
        {!pendingChanges && pendingOperations.length > 0 && (
          <div className="ax-v2">
            <SaveBar
              key={`operations-${showOperationSave}`}
              initiallyConfirming={showOperationSave}
              items={operationItems}
              error={showOperationSave ? message : ''}
              saving={savingOperations}
              onDiscard={() => {
                setPendingOperations([])
                setShowOperationSave(false)
                setMessage('')
              }}
              onConfirm={(password) => {
                setShowOperationSave(true)
                return confirmOperations(password)
              }}
            />
          </div>
        )}
      </div>
      {numberRequest && (
        <PlayerNumberRequestModal
          request={numberRequest}
          onCancel={() => setNumberRequest(null)}
          onSubmit={(requestedNumber) => void requestPlayerNumber(numberRequest.teamId, numberRequest.playerId, numberRequest.playerName, numberRequest.currentNumber, requestedNumber)}
        />
      )}
    </main>
  )
}
