'use client'

import type { PageVm } from '../../_hooks/page-vm';
import { PageBlock3 } from './block-3';
import { PageBlock4 } from './block-4';

export function PageBlock2({ vm }: { vm: PageVm }) {
  // sin datos
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
              
      <PageBlock3 vm={vm} />
      <PageBlock4 vm={vm} />
      
            </div>
    </>
  )
}
