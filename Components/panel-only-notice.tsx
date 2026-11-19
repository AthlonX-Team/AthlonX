'use client'

import { Info } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { Button, ButtonLink, Card, CardHeader, Notice } from './mi-equipo/ui'

// Cuenta creada solo para el panel administrativo: no tiene cuenta en la plataforma.
export function PanelOnlyNotice() {
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[640px] px-4 pb-16 pt-10 sm:px-8">
        <Card labelledBy="solo-panel" className="space-y-4">
          <CardHeader id="solo-panel" title="Este correo no está registrado en AthlonX" />
          <Notice tone="warning" icon={Info}>
            Tu cuenta es solo para el panel administrativo. Para usar la plataforma, regístrate con otro correo.
          </Notice>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/panel-admin" variant="primary">
              Ir al panel administrativo
            </ButtonLink>
            <Button
              variant="secondary"
              onClick={async () => {
                await supabase?.auth.signOut()
                window.location.href = '/'
              }}
            >
              Cerrar sesión
            </Button>
          </div>
        </Card>
      </div>
    </main>
  )
}
