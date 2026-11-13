'use client'

import { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Info } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { PiMicrosoftOutlookLogo } from 'react-icons/pi';
import Link from 'next/link';
import { supabase } from '../../../../lib/supabase';
import { loadAccountPlan, planFlag } from '../../../../lib/account-plans';
import { Badge, Button, Notice } from '../../../mi-equipo/ui';
import { Card, CardRow, Hint, InlineConfirm, RowList, SaveStatus, Segmented, SettingRow, useSaveStatus } from '../../ui';
import { ReminderEditor } from '../../../calendario/reminder-editor';
import { reminderEventTypes } from '../../../../lib/reminders';
import { Channel, GoogleStatus } from '../utils';
import { channelOptions, googleMessages, sessionToken } from '../utils';
import { createConnectionssectionPart1 } from './connections-section-modules/actions/part-1';
import { useConnectionssectionState } from './connections-section-modules/hooks/use-connections-section-state';
import { useConnectionssectionSync } from './connections-section-modules/hooks/use-connections-section-sync';
import { ConnectionssectionBlock1 } from './connections-section-modules/sections/block-1';

export function ConnectionsSection({ accountType = 'persona', accountId }: { accountType?: 'persona' | 'equipo' | 'organizacion'; accountId?: string }) {
  const estado = useConnectionssectionState({ accountType, accountId })
  const r0 = createConnectionssectionPart1({ ...estado })
  const todo = { ...estado, ...r0 }

  useConnectionssectionSync(todo)
  return (
<CardRow>
      <ConnectionssectionBlock1 vm={todo} />
      </CardRow>
  )
}
