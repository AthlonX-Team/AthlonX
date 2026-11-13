'use client'

import { Info } from 'lucide-react'
import { Button, Notice, PageHeader, Segment } from '../../../../../../Components/mi-equipo/ui'
import { groups } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock1({ vm }: { vm: PageVm }) {
  const { group, setGroup, setDraft, message, load } = vm
  return (
    <>
      <PageHeader
        title="Planes"
        actions={
          <Button variant="secondary" onClick={() => void load()}>
            Actualizar
          </Button>
        }
      />
      {message && (
        <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>
          {message.text}
        </Notice>
      )}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tipo de cuenta">
        {groups.map((item) => (
          <Segment
            key={item.id}
            active={group === item.id}
            label={item.label}
            onClick={() => {
              setGroup(item.id)
              setDraft(null)
            }}
          />
        ))}
      </div>
    </>
  )
}
