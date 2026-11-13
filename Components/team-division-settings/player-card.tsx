'use client'

import { Trash2 } from 'lucide-react'
import Link from 'next/link'

export function PlayerCard({
  name,
  detail,
  profileId,
  avatarUrl,
  editing,
  removing,
  onRemove,
}: {
  name: string
  detail: string
  profileId: string
  avatarUrl?: string | null
  editing: boolean
  removing: boolean
  onRemove: () => void
}) {
  return (
    <article className="relative rounded-xl border border-[#1f4057] bg-[#0b1d2c] p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#b4ff45] font-bold text-[#07131e]">
          {avatarUrl ? <img src={avatarUrl} alt={`Foto de ${name}`} className="h-full w-full object-cover" /> : name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white">{name}</p>
          <p className="mt-1 truncate text-[11px] text-slate-400">#-- · {detail}</p>
        </div>
      </div>
      <Link href={`/perfil/${profileId}`} className="mt-3 inline-block text-[11px] font-bold text-[#b4ff45] hover:text-white">
        Visitar perfil
      </Link>
      {editing && (
        <button
          type="button"
          onClick={onRemove}
          disabled={removing}
          aria-label={`Eliminar ${name}`}
          className="absolute bottom-3 right-3 cursor-pointer rounded-md p-1.5 text-slate-500 hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
        >
          <Trash2 size={14} />
        </button>
      )}
    </article>
  )
}
