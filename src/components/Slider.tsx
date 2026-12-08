import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react'
import styles from './Slider.module.scss'

interface SliderProps {
  /** 0–1 */
  value: number
  onChange: (value: number) => void
  label: string
  /** Called on double-click (desktop), e.g. to reset to a default. */
  onReset?: () => void
  className?: string
}

const KEY_STEP = 0.05
const clamp = (v: number) => Math.min(1, Math.max(0, v))

/**
 * Custom horizontal slider built on pointer events so it works the same with
 * mouse, touch and pen. Horizontal drags adjust the value; vertical swipes still
 * scroll the page (touch-action: pan-y).
 */
export function Slider({ value, onChange, label, onReset, className }: SliderProps) {
  const ref = useRef<HTMLDivElement>(null)

  function valueFromPointer(clientX: number) {
    const el = ref.current
    if (!el) return value
    const rect = el.getBoundingClientRect()
    const thumb = parseFloat(getComputedStyle(el).getPropertyValue('--thumb-width')) || 0
    return clamp((clientX - rect.left - thumb / 2) / (rect.width - thumb))
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    onChange(valueFromPointer(e.clientX))
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    onChange(valueFromPointer(e.clientX))
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? value + KEY_STEP
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? value - KEY_STEP
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 1
              : null
    if (next === null) return
    e.preventDefault()
    onChange(clamp(next))
  }

  return (
    <div
      ref={ref}
      className={[styles.slider, className].filter(Boolean).join(' ')}
      style={{ '--value': value } as CSSProperties}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      onDoubleClick={onReset}
    >
      <div className={styles.fill} />
      <div className={styles.thumb} />
      <div className={styles.rest} />
    </div>
  )
}
