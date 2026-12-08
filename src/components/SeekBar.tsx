import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import styles from './SeekBar.module.scss'

interface SeekBarProps {
  /** 0–1 */
  progress: number
  label: string
  /** When given, the bar can be dragged/tapped to jump. Omit for a display-only bar. */
  onSeek?: (fraction: number) => void
}

const KEY_STEP = 0.05
const clamp = (v: number) => Math.min(1, Math.max(0, v))

function fractionAt(el: HTMLElement, clientX: number) {
  const rect = el.getBoundingClientRect()
  return clamp((clientX - rect.left) / rect.width)
}

/**
 * Playback progress bar. When seekable, dragging previews the position and the
 * actual seek happens on release, so audio doesn't stutter while dragging.
 */
export function SeekBar({ progress, label, onSeek }: SeekBarProps) {
  // Position shown while dragging; null when not dragging.
  const [dragValue, setDragValue] = useState<number | null>(null)
  const shown = dragValue ?? progress

  const common = {
    className: styles.bar,
    'aria-label': label,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
    'aria-valuenow': Math.round(shown * 100),
  }
  const fill = <div className={styles.fill} style={{ width: `${shown * 100}%` }} />

  if (!onSeek) {
    return (
      <div role="progressbar" {...common}>
        {fill}
      </div>
    )
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragValue(fractionAt(e.currentTarget, e.clientX))
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    setDragValue(fractionAt(e.currentTarget, e.clientX))
  }

  function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (dragValue === null) return
    onSeek?.(fractionAt(e.currentTarget, e.clientX))
    setDragValue(null)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === 'ArrowRight' ? KEY_STEP : e.key === 'ArrowLeft' ? -KEY_STEP : null
    if (step === null && e.key !== 'Home') return
    e.preventDefault()
    onSeek?.(e.key === 'Home' ? 0 : clamp(progress + (step ?? 0)))
  }

  return (
    <div
      role="slider"
      tabIndex={0}
      {...common}
      data-seekable
      data-dragging={dragValue !== null}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      // Vertical scroll took over (pan-y) or the gesture was aborted: drop the preview.
      onPointerCancel={() => setDragValue(null)}
      onKeyDown={handleKeyDown}
    >
      {fill}
      <div className={styles.playhead} style={{ left: `${shown * 100}%` }} />
    </div>
  )
}
