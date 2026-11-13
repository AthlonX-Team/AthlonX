'use client'

import type { PageVm } from '../../_hooks/page-vm';
import { PageBlock2 } from './block-2';
import { PageBlock3 } from './block-3';

export function PageBlock1({ vm }: { vm: PageVm }) {
  // sin datos
  return (
    <>
      <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-8 lg:px-10">
              
      <PageBlock2 vm={vm} />
      <PageBlock3 vm={vm} />
      
            </div>
    </>
  )
}
