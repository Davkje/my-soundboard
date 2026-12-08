import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import styles from './Knob.module.scss'

interface KnobProps {
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  label: string
  /** Double-click resets to this. */
  defaultValue?: number
  /** Text for the value, e.g. `v => `${v}s``. */
  format?: (value: number) => string
  /** Vertical drag distance per step. Use more for knobs with few steps. */
  pxPerStep?: number
}

// The knob sweeps 270°, from 7:30 (-135°) to 4:30 (+135°), like a synth.
const SWEEP = 270

const SIZE = 40
const CENTER = SIZE / 2
const RADIUS = 16

function polar(angleDeg: number, r = RADIUS) {
  const a = (angleDeg * Math.PI) / 180
  return { x: CENTER + r * Math.sin(a), y: CENTER - r * Math.cos(a) }
}

function arc(fromDeg: number, toDeg: number) {
  const start = polar(fromDeg)
  const end = polar(toDeg)
  const large = toDeg - fromDeg > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${large} 1 ${end.x} ${end.y}`
}

/**
 * Rotary knob for integer values. Drag up/down (mouse or touch), scroll the wheel,
 * or use the arrow keys.
 */
export function Knob({
  value,
  min,
  max,
  onChange,
  label,
  defaultValue,
  format = String,
  pxPerStep = 14,
}: KnobProps) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startY: number; startValue: number } | null>(null)
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v)))

  // Wheel needs a non-passive native listener to be able to preventDefault (no page scroll).
  // Keep the latest value/handler in a ref so the listener is attached once.
  const latest = useRef({ value, onChange, clamp })
  useEffect(() => {
    latest.current = { value, onChange, clamp }
  })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const { value, onChange, clamp } = latest.current
      const next = clamp(value + (e.deltaY < 0 ? 1 : -1))
      if (next !== value) onChange(next)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startY: e.clientY, startValue: value }
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return
    const steps = (drag.current.startY - e.clientY) / pxPerStep
    const next = clamp(drag.current.startValue + steps)
    if (next !== value) onChange(next)
  }

  function endDrag() {
    drag.current = null
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const delta =
      e.key === 'ArrowUp' || e.key === 'ArrowRight'
        ? 1
        : e.key === 'ArrowDown' || e.key === 'ArrowLeft'
          ? -1
          : 0
    let next: number | null = delta ? clamp(value + delta) : null
    if (e.key === 'Home') next = min
    if (e.key === 'End') next = max
    if (next === null) return
    e.preventDefault()
    if (next !== value) onChange(next)
  }

  const fraction = (value - min) / (max - min)
  const startDeg = -SWEEP / 2
  const valueDeg = startDeg + fraction * SWEEP
  const tip = polar(valueDeg, RADIUS - 5)

  return (
    <div
      ref={ref}
      className={styles.knob}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={format(value)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={handleKeyDown}
      onDoubleClick={defaultValue !== undefined ? () => onChange(defaultValue) : undefined}
    >
      <svg className={styles.dial} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden>
        <circle className={styles.body} cx={CENTER} cy={CENTER} r={RADIUS - 3} />
        <path className={styles.track} d={arc(startDeg, -startDeg)} />
        {fraction > 0 && <path className={styles.value} d={arc(startDeg, valueDeg)} />}
        <line className={styles.pointer} x1={CENTER} y1={CENTER} x2={tip.x} y2={tip.y} />
      </svg>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.readout}>{format(value)}</span>
      </span>
    </div>
  )
}
