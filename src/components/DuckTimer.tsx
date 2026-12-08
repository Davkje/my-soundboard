import type { CSSProperties } from 'react'
import styles from './DuckTimer.module.scss'

export interface DuckRun {
  /** Unique per run; changing it restarts the animation. */
  id: number
  /** Time until all ducked sounds are back at full volume (attack + hold + release). */
  totalMs: number
}

interface DuckTimerProps {
  run: DuckRun | null
  onDone: () => void
}

const SIZE = 40
const C = SIZE / 2
const R = 16

/**
 * Pie that empties clockwise while a duck is in progress. The pie is a circle
 * stroked with a width equal to its diameter, whose dash offset is animated in CSS,
 * so no JS timer is needed. Hidden when idle, but keeps its space so the layout doesn't shift.
 */
export function DuckTimer({ run, onDone }: DuckTimerProps) {
  return (
    <div
      className={styles.timer}
      data-active={run !== null}
      role="timer"
      aria-label={run ? 'Duck in progress' : 'No duck active'}
      title="Time until ducked sounds are back to normal volume"
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden>
        <circle className={styles.face} cx={C} cy={C} r={R} />
        {run && (
          <circle
            // New key per run restarts the CSS animation.
            key={run.id}
            className={styles.pie}
            cx={C}
            cy={C}
            r={R / 2}
            strokeWidth={R}
            pathLength={100}
            style={{ '--duration': `${run.totalMs}ms` } as CSSProperties}
            onAnimationEnd={onDone}
          />
        )}
      </svg>
    </div>
  )
}
