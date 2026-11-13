'use client'

import { maxMargin } from '../../../../../lib/image-compress'
import type { ImageuploadfieldVm } from '../hooks/use-image-upload-field-state'

export function ImageuploadfieldBlock1({ vm }: { vm: ImageuploadfieldVm }) {
  const {
    label,
    value,
    kind,
    disabled,
    hint,
    onChange,
    input,
    drag,
    pending,
    zoom,
    minZoom,
    offset,
    margin,
    setMargin,
    busy,
    error,
    frame,
    pick,
    changeZoom,
    onPointerDown,
    onPointerMove,
    closeCrop,
    confirm,
    button,
    primary,
    preview,
    scale,
    previewWidth,
    previewK,
    k,
    inset,
  } = vm
  return (
    <>
      <p className="text-sm font-semibold text-[var(--ax-text)]">{label}</p>
      {!pending && (
        <div className="flex flex-wrap items-center gap-3">
          <div className={`${preview} flex items-center justify-center overflow-hidden border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]`}>
            {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="px-2 text-center text-xs text-[var(--ax-muted)]">Sin imagen</span>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={disabled || busy} onClick={() => input.current?.click()} className={button}>
              {value ? 'Cambiar imagen' : 'Subir imagen'}
            </button>
            {value && (
              <button type="button" disabled={disabled || busy} onClick={() => onChange(null)} className={button}>
                Quitar
              </button>
            )}
          </div>
        </div>
      )}
      {pending && (
        <div className="space-y-4 rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
          <p className="text-xs text-[var(--ax-muted)]">Arrastra la imagen para elegir la parte visible y ajusta el zoom.</p>
          <div className="flex flex-wrap items-start gap-4">
            <div
              role="application"
              aria-label="Encuadre de la imagen"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={() => {
                drag.current = null
              }}
              onPointerCancel={() => {
                drag.current = null
              }}
              style={{ width: frame.width, height: frame.height }}
              className={'relative max-w-full cursor-grab touch-none select-none overflow-hidden rounded-[10px] border border-[var(--ax-accent-line)] ' +
                'bg-[var(--ax-surface-raised)] active:cursor-grabbing'}
            >
              <div className="absolute overflow-hidden" style={{ left: inset.left, top: inset.top, width: frame.width * k, height: frame.height * k }}>
                <img
                  src={pending.url}
                  alt=""
                  draggable={false}
                  style={{ left: offset.x * k, top: offset.y * k, width: pending.imgWidth * scale * k, height: pending.imgHeight * scale * k, maxWidth: 'none' }}
                  className="pointer-events-none absolute"
                />
              </div>
            </div>
            <div className="min-w-0 space-y-2">
              <p className="text-xs font-semibold text-[var(--ax-text)]">Así se verá</p>
              <div
                style={{ width: previewWidth, height: frame.height * previewK }}
                className={`${kind === 'avatar' ? 'rounded-full' : 'rounded-[10px]'} relative overflow-hidden border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]`}
              >
                <div className="absolute overflow-hidden" style={{ left: inset.left * previewK, top: inset.top * previewK, width: frame.width * k * previewK, height: frame.height * k * previewK }}>
                  <img
                    src={pending.url}
                    alt=""
                    draggable={false}
                    style={{
                      left: offset.x * k * previewK,
                      top: offset.y * k * previewK,
                      width: pending.imgWidth * scale * k * previewK,
                      height: pending.imgHeight * scale * k * previewK,
                      maxWidth: 'none',
                    }}
                    className="pointer-events-none absolute"
                  />
                </div>
              </div>
              <label className="block text-xs text-[var(--ax-muted)]">
                Margen (espacio alrededor)
                <input type="range" min={0} max={maxMargin} step={0.01} value={margin} disabled={busy} onChange={(event) => setMargin(Number(event.target.value))} className="mt-1 block w-full" />
              </label>
              <label className="block text-xs text-[var(--ax-muted)]">
                Zoom
                <input type="range" min={minZoom} max={3} step={0.01} value={zoom} disabled={busy} onChange={(event) => changeZoom(Number(event.target.value))} className="mt-1 block w-full" />
              </label>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={confirm} className={primary}>
              {busy ? 'Comprimiendo y subiendo…' : 'Guardar imagen'}
            </button>
            <button type="button" disabled={busy} onClick={closeCrop} className={button}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={label} disabled={disabled || busy} onChange={(event) => void pick(event.target.files?.[0])} />
      {hint && !pending && <p className="text-xs text-[var(--ax-muted)]">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs text-red-200">
          {error}
        </p>
      )}
    </>
  )
}
