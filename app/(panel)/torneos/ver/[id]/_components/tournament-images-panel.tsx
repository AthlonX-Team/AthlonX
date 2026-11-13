'use client'

import { ImageUploadField } from '../../../../../../Components/image-upload-field/image-upload-field/image-upload-field'
import { imageFolders } from '../../../../../../lib/image-upload'
import { useState } from 'react'
import { supabase } from '../../../../../../lib/supabase'

export function TournamentImagesPanel({ tournamentId, logoUrl, coverUrl }: { tournamentId: string; logoUrl: string | null; coverUrl: string | null }) {
  const [error, setError] = useState('')
  async function save(column: 'logo_url' | 'cover_url', url: string | null) {
    if (!supabase) return
    const { error: updateError } = await supabase
      .from('tournaments')
      .update({ [column]: url })
      .eq('id', tournamentId)
    if (updateError) return setError(updateError.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }
  return (
    <div className="mt-5 grid gap-6 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-5 md:grid-cols-2">
      <ImageUploadField
        label="Imagen de perfil del torneo"
        value={logoUrl}
        kind="avatar"
        folder={imageFolders.torneo(tournamentId)}
        slot="logo"
        hint="Cuadrada. Se muestra junto al nombre del torneo."
        onChange={(url) => void save('logo_url', url)}
      />
      <ImageUploadField
        label="Banner del torneo"
        value={coverUrl}
        kind="banner"
        folder={imageFolders.torneo(tournamentId)}
        slot="banner"
        hint="Horizontal. Se comprime en tu navegador antes de subirlo."
        onChange={(url) => void save('cover_url', url)}
      />
      {error && (
        <p role="alert" className="text-xs text-red-200 md:col-span-2">
          {error}
        </p>
      )}
    </div>
  )
}
