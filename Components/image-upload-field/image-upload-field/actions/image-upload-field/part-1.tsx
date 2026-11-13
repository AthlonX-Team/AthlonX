'use client'

import { PointerEvent } from 'react';
import { clampFrameOffset, fitZoom, frameScale, FrameView } from '../../../../../lib/image-compress';
import { uploadProfileImage } from '../../../../../lib/image-upload';
import { readSize } from '../../../utils';
import type { useImageuploadfieldState } from '../../_hooks/use-image-upload-field-state';

export function createImageuploadfieldPart1(ctx: ReturnType<typeof useImageuploadfieldState>) {
  const { kind, folder, slot, disabled, onChange, input, drag, pending, setPending, zoom, setZoom, setMinZoom, offset, setOffset, margin, setMargin, setBusy, setError, frame } = ctx

  function centered(imgWidth: number, imgHeight: number, nextZoom: number) {
      const scale = frameScale(imgWidth, imgHeight, frame.width, frame.height, nextZoom)
      return clampFrameOffset((frame.width - imgWidth * scale) / 2, (frame.height - imgHeight * scale) / 2, imgWidth, imgHeight, frame.width, frame.height, scale)
    }
  async function pick(file: File | undefined) {
      if (!file) return
      setError('')
      try {
        const url = URL.createObjectURL(file)
        const size = await readSize(url).catch((cause) => { URL.revokeObjectURL(url); throw cause })
        const fit = fitZoom(size.width, size.height, frame.width, frame.height)
        setPending({ file, url, imgWidth: size.width, imgHeight: size.height })
        setMinZoom(fit)
        setZoom(fit)
        setMargin(0.1)
        setOffset(centered(size.width, size.height, fit))
      } catch (cause) {
        setError((cause as Error).message || 'No se pudo abrir la imagen.')
      } finally {
        if (input.current) input.current.value = ''
      }
    }
  function changeZoom(nextZoom: number) {
      if (!pending) return
      setZoom(nextZoom)
      setOffset(centered(pending.imgWidth, pending.imgHeight, nextZoom))
    }
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
      event.currentTarget.setPointerCapture(event.pointerId)
      drag.current = { x: event.clientX, y: event.clientY, startX: offset.x, startY: offset.y }
    }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
      if (!pending || !drag.current) return
      const scale = frameScale(pending.imgWidth, pending.imgHeight, frame.width, frame.height, zoom)
      const k = 1 - 2 * margin
      const next = clampFrameOffset(
        drag.current.startX + (event.clientX - drag.current.x) / k,
        drag.current.startY + (event.clientY - drag.current.y) / k,
        pending.imgWidth, pending.imgHeight, frame.width, frame.height, scale,
      )
      setOffset(next)
    }
  function closeCrop() {
      if (pending) URL.revokeObjectURL(pending.url)
      setPending(null)
      drag.current = null
    }
  async function confirm() {
      if (!pending) return
      setBusy(true)
      setError('')
      try {
        const view: FrameView = { scale: frameScale(pending.imgWidth, pending.imgHeight, frame.width, frame.height, zoom), x: offset.x, y: offset.y, frameWidth: frame.width, frameHeight: frame.height }
        const url = await uploadProfileImage(pending.file, kind, folder, slot, view, margin)
        onChange(url)
        closeCrop()
      } catch (cause) {
        setError((cause as Error).message || 'No se pudo subir la imagen.')
      } finally {
        setBusy(false)
      }
    }
  const button = 'inline-flex h-10 cursor-pointer items-center rounded-[10px] border border-[var(--ax-line-strong)] px-4 text-[13px] font-semibold text-[var(--ax-text)] transition-colors hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-50'
  const primary = 'inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-[var(--ax-accent)] px-4 text-[13px] font-bold text-[var(--ax-on-accent)] disabled:cursor-not-allowed disabled:opacity-50'
  const preview = kind === 'avatar' ? 'h-24 w-24 rounded-[14px]' : 'h-28 w-full max-w-md rounded-[14px]'
  const scale = pending ? frameScale(pending.imgWidth, pending.imgHeight, frame.width, frame.height, zoom) : 1
  const previewWidth = kind === 'avatar' ? 80 : 160
  const previewK = previewWidth / frame.width
  // La imagen ocupa el recuadro menos el margen: k es esa proporción.
    const k = 1 - 2 * margin
  const inset = { left: margin * frame.width, top: margin * frame.height }

  return {
    centered,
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
  }
}
