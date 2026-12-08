import type { CSSProperties } from 'react'
import styles from './Equalizer.module.scss'

const BARS = 5

interface EqualizerProps {
  active: boolean
  /** 0–1, usually the sound's volume. Scales how far the bars move. */
  level?: number
}

/**
 * Small animated "sound wave" icon. Each bar runs the same keyframes with its own
 * duration and delay (set in the SCSS), so together they look random.
 * Sized in em, so it scales with the surrounding font size.
 */
export function Equalizer({ active, level = 1 }: EqualizerProps) {
  // sqrt so low volumes still move visibly (volume is linear, perception isn't).
  const style = { '--level': Math.sqrt(Math.min(1, Math.max(0, level))) } as CSSProperties
  return (
    <span className={styles.equalizer} data-active={active} style={style} aria-hidden>
      {Array.from({ length: BARS }, (_, i) => (
        <span key={i} className={styles.bar} />
      ))}
    </span>
  )
}
