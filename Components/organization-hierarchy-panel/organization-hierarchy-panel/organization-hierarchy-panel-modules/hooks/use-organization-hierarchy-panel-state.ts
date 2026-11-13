'use client'

import { useState } from 'react'
import { OrganizationNode, OrganizationOption } from '../../../types'
import type { createOrganizationhierarchypanelPart1 } from '../actions/part-1'

// Estado y valores derivados de organization-hierarchy-panel.
export function useOrganizationhierarchypanelState({ rootOrganizationId }: { rootOrganizationId: string }) {
  const [nodes, setNodes] = useState<OrganizationNode[]>([])
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<OrganizationOption[]>([])
  const [selectedOrganization, setSelectedOrganization] = useState<OrganizationOption | null>(null)
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('')
  return {
    rootOrganizationId,
    nodes,
    setNodes,
    query,
    setQuery,
    options,
    setOptions,
    selectedOrganization,
    setSelectedOrganization,
    loading,
    setLoading,
    searching,
    setSearching,
    message,
    setMessage,
  }
}

export type OrganizationhierarchypanelVm = ReturnType<typeof useOrganizationhierarchypanelState> & ReturnType<typeof createOrganizationhierarchypanelPart1>
