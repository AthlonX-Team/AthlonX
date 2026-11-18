import { NextResponse } from 'next/server'
import { sendPendingNotices } from '../../../../lib/server/billing'
import { adminClient, verifyPaguelofacilTransaction } from '../../../../lib/server/paguelofacil'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as Record<string, unknown>
    const codOper = typeof payload.codOper === 'string' ? payload.codOper : null
    const status = Number(payload.status)
    const operationType = typeof payload.operationType === 'string' ? payload.operationType.toUpperCase() : ''
    let verifiedPayload = payload
    if (status === 1 && ['AUTH_CAPTURE', 'CAPTURE', 'RECURRENT'].includes(operationType)) {
      if (!codOper) return new NextResponse(null, { status: 200 })
      const verification = await verifyPaguelofacilTransaction(codOper)
      const data = (verification as { data?: unknown }).data
      const candidate = Array.isArray(data) ? data.find((item) => typeof item === 'object' && item !== null && (item as Record<string, unknown>).codOper === codOper) : data
      if (!candidate || typeof candidate !== 'object') return new NextResponse(null, { status: 200 })
      verifiedPayload = { ...payload, ...(candidate as Record<string, unknown>), verification }
    }
    const admin = adminClient()
    const { error } = await admin.rpc('platform_process_paguelofacil_webhook', { p_payload: verifiedPayload })
    if (error) console.error('PagueloFacil webhook:', error.message)
    // El correo de pago aprobado o rechazado sale de inmediato; si falla, lo reintenta la tarea diaria.
    else await sendPendingNotices(admin).catch((err: Error) => console.error('Avisos de pago:', err.message))
  } catch (error) {
    console.error('PagueloFacil webhook inválido:', error)
  }
  // PagueloFacil debe poder reintentar sin convertir un duplicado en un error.
  return new NextResponse(null, { status: 200 })
}
