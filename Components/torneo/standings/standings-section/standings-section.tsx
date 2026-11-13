import { useEffect, useRef, useState } from 'react'
import { Check, CircleAlert, FileDown, FileText, Minus, Plus, SlidersHorizontal, Table2, X } from 'lucide-react'
import { Button, Card, cx, EmptyState, FieldLabel, IconButton, inputClass, Notice } from '../../../mi-equipo/ui'
import { Switch } from '../../../mi-perfil/ui'
import { supabase } from '../../../../lib/supabase'
import { compactHtml, downloadBlob, initialsOf, officialHtml, openPrintWindow, shareImage, signed, PrintDivision, PrintDocument, PrintOptions } from '../../../../lib/standings-print'
import { DesignThumb } from '../design-thumb'
import { OptionRow } from '../option-row'
import { ResultPills } from '../result-pills'
import { TeamCrest } from '../team-crest'
import { AdjustmentHistory, PdfDesign, Row, StandingAdjustment, StandingsMatch, StandingsTeam, StandingsTournament } from '../types'
import { adjustmentTone, calculateDivisionRows, shortDate, tiebreakNames } from '../utils'
import { createStandingssectionPart1 } from './actions/standings-section/part-1'
import { createStandingssectionPart2 } from './actions/standings-section/part-2'
import { createStandingssectionPart3 } from './actions/standings-section/part-3'
import { useStandingssectionState } from './_hooks/use-standings-section-state'
import { useStandingssectionSync } from './_hooks/use-standings-section-sync'
import { StandingssectionSection1 } from './sections/standings-section/section-1'
import { StandingssectionSection2 } from './sections/standings-section/section-2'
import { StandingssectionSection3 } from './sections/standings-section/section-3'

export function StandingsSection({
  tournament,
  teams,
  matches,
  playoffMatches = [],
  zoneSize,
}: {
  tournament: StandingsTournament
  teams: StandingsTeam[]
  matches: StandingsMatch[]
  playoffMatches?: StandingsMatch[]
  zoneSize?: number
}) {
  const estado = useStandingssectionState({ tournament, teams, matches, playoffMatches, zoneSize })
  const r0 = createStandingssectionPart1({ ...estado })
  const r1 = createStandingssectionPart2({ ...estado, ...r0 })
  const r2 = createStandingssectionPart3({ ...estado, ...r0, ...r1 })
  const todo = { ...estado, ...r0, ...r1, ...r2 }
  const { divisions } = todo

  if (!divisions.length)
    return (
      <div className="ax-v2">
        <Card>
          <EmptyState icon={Table2} title="Todavía no hay divisiones" description="La tabla aparece cuando el torneo tenga divisiones con equipos inscritos." />
        </Card>
      </div>
    )
  useStandingssectionSync(todo)
  return (
    <div className="ax-v2 space-y-5">
      <StandingssectionSection1 vm={todo} />
      <StandingssectionSection2 vm={todo} />
      <StandingssectionSection3 vm={todo} />
    </div>
  )
}
