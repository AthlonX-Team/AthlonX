import { NextResponse } from 'next/server'
import { platformYappy } from '../../../../../lib/server/platform-yappy'
import { yappyHosts } from '../../../../../lib/server/yappy'
import { logRouteError } from '../../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Solo lo público para el botón: el script de Yappy del ambiente configurado. Nunca el secreto ni el comercio.
export async function GET() {
  try {
    const yappy = await platformYappy()
    if (!yappy) return NextResponse.json({ error: 'Yappy no configurado' }, { status: 503 })
    return NextResponse.json({ cdn: yappyHosts[yappy.environment].cdn })
  } catch (error) {
    logRouteError('pagos/yappy/config', error)
    return NextResponse.json({ error: 'No disponible' }, { status: 500 })
  }
}
