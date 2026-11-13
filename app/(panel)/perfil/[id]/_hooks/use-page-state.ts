'use client'

import { useParams, useRouter } from 'next/navigation'
import { useState } from 'react'
import { PersonaPayload } from '../_components/types'

// Estado y valores derivados de page.
export function usePageState() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<PersonaPayload | null>(null)
  const [watermark, setWatermark] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  return {
    params,
    router,
    data,
    setData,
    watermark,
    setWatermark,
    loading,
    setLoading,
    error,
    setError,
  }
}
