'use client'

import { CheckCircle2, ChevronDown, ChevronUp, HeartPulse, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../../lib/supabase';
import { abrirDocumentoSalud, subirArchivo } from '../../../../lib/file-upload';
import { Badge, Button, Card, CardHeader, EmptyState, Notice, Segment, inputClass, FieldLabel } from '../../../mi-equipo/ui';
import { Injury, Status } from '../types';
import { acceptedFiles, formatDate, maxFileBytes, statusChoices, statusLabels } from '../utils';
import { createInjuriespanelPart1 } from './injuries-panel-modules/actions/part-1';
import { useInjuriespanelState } from './injuries-panel-modules/hooks/use-injuries-panel-state';
import { useInjuriespanelSync } from './injuries-panel-modules/hooks/use-injuries-panel-sync';
import { InjuriespanelBlock1 } from './injuries-panel-modules/sections/block-1';

export function InjuriesPanel() {
  const estado = useInjuriespanelState()
  const r0 = createInjuriespanelPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useInjuriespanelSync(todo)
  return (
<div className="grid gap-4">
      <InjuriespanelBlock1 vm={todo} />
      </div>
  )
}
