'use client'

import { SettingRow } from './setting-row';
import { Switch } from './switch';

export function Toggle({ label, description, checked, onChange, disabled = false }: { label: string; description?: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return <SettingRow title={label} description={description} right={<Switch label={label} checked={checked} onChange={onChange} disabled={disabled} />} />
}
